import { randomUUID } from "node:crypto";

export const reportCacheKey = (userId) => `sweety:reports:v1:${userId}`;

// Atomically retrieve the generation and requested report.
// Create a new expiring hash if it does not already exist.
const READ_REPORT_SCRIPT = `
local generation = redis.call(
  "HGET", KEYS[1], "_generation"
)

if not generation then
  generation = ARGV[1]

  redis.call(
    "HSET", KEYS[1], "_generation", generation
  )

  redis.call(
    "EXPIRE", KEYS[1], tonumber(ARGV[2])
  )
end

local cached = redis.call(
  "HGET", KEYS[1], ARGV[3]
)

return { generation, cached or false }
`;

// Store the report only if its original generation
// still exists and has not changed.
const WRITE_REPORT_SCRIPT = `
local generation = redis.call(
  "HGET", KEYS[1], "_generation"
)

if generation ~= ARGV[1] then
  return 0
end

redis.call(
  "HSET", KEYS[1], ARGV[2], ARGV[3]
)

return 1
`;

export function createReportCache(client, ttlSeconds = 60) {
  let bypassUntil = 0;

  const isConnected = () => client?.status === "ready";

  const canUseCache = () => isConnected() && Date.now() >= bypassUntil;

  // Temporarily bypass Redis following an error.
  // This allows old cached entries to expire.
  const temporarilyBypassCache = () => {
    bypassUntil = Math.max(bypassUntil, Date.now() + ttlSeconds * 1000);
  };

  async function getOrLoad(userId, type, selectedDate, load) {
    // No Redis or temporary cache failure
    if (!canUseCache()) {
      return load();
    }

    const key = reportCacheKey(userId);

    const field = `${type}:${selectedDate}`;

    let generation;

    // Step 1: Check Redis
    try {
      const result = await client.eval(
        READ_REPORT_SCRIPT,
        1,
        key,
        randomUUID(),
        String(ttlSeconds),
        field,
      );

      generation = result[0];

      const cached = result[1];

      if (cached && canUseCache()) {
        return JSON.parse(cached);
      }
    } catch {
      temporarilyBypassCache();

      return load();
    }

    // Step 2: Cache miss — calculate using PostgreSQL
    const report = await load();

    // Step 3: Cache the newly generated report
    if (generation && canUseCache()) {
      try {
        await client.eval(
          WRITE_REPORT_SCRIPT,
          1,
          key,
          generation,
          field,
          JSON.stringify(report),
        );
      } catch {
        // Return the valid database result even
        // when storing it in Redis fails.
        temporarilyBypassCache();
      }
    }

    return report;
  }

  async function invalidate(userId) {
    // Redis is not configured
    if (!client) return;

    if (!isConnected()) {
      temporarilyBypassCache();

      return;
    }

    try {
      await client.del(reportCacheKey(userId));
    } catch {
      // A database write has already succeeded.
      // Do not reject that successful operation
      // because the optional cache is unavailable.
      temporarilyBypassCache();
    }
  }

  return {
    getOrLoad,
    invalidate,
  };
}
