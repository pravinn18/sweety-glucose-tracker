import { randomUUID } from "node:crypto";

export const reportCacheKey = (userId) => `sweety:reports:v1:${userId}`;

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

  const temporarilyBypassCache = () => {
    bypassUntil = Math.max(bypassUntil, Date.now() + ttlSeconds * 1000);
  };

  async function getOrLoad(userId, type, selectedDate, load) {
    if (!canUseCache()) {
      return load();
    }

    const key = reportCacheKey(userId);

    const field = `${type}:${selectedDate}`;

    let generation;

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

    const report = await load();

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
        temporarilyBypassCache();
      }
    }

    return report;
  }

  async function invalidate(userId) {
    if (!client) return;

    if (!isConnected()) {
      temporarilyBypassCache();

      return;
    }

    try {
      await client.del(reportCacheKey(userId));
    } catch {
      temporarilyBypassCache();
    }
  }

  return {
    getOrLoad,
    invalidate,
  };
}
