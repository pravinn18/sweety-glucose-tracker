import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";

import Redis from "ioredis";

import { randomUUID } from "node:crypto";

import { createReportCache, reportCacheKey } from "../src/utils/reportCache.js";

const enabled = process.env.SWEETY_DOCKER_TESTS === "1";

const DATE = "2024-03-15";

// These tests do not require Redis.
describe("Report cache fallback", () => {
  it("uses PostgreSQL when Redis is disabled", async () => {
    const cache = createReportCache(null);

    const load = vi.fn().mockResolvedValue({
      statistics: {
        count: 1,
        avg: 100,
      },
    });

    const result = await cache.getOrLoad("test-user", "daily", DATE, load);

    expect(load).toHaveBeenCalledTimes(1);

    expect(result.statistics.avg).toBe(100);
  });

  it("returns fresh results when Redis commands fail", async () => {
    const client = {
      status: "ready",

      eval: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
    };

    const cache = createReportCache(client);

    const load = vi.fn().mockResolvedValue({
      statistics: {
        count: 1,
        avg: 110,
      },
    });

    const result = await cache.getOrLoad("test-user", "daily", DATE, load);

    expect(load).toHaveBeenCalledTimes(1);

    expect(result.statistics.avg).toBe(110);
  });

  it("bypasses potentially stale cache after failed invalidation", async () => {
    const client = {
      status: "ready",

      del: vi.fn().mockRejectedValue(new Error("Redis unavailable")),

      eval: vi.fn().mockResolvedValue([
        "old-generation",

        JSON.stringify({
          statistics: {
            avg: 100,
          },
        }),
      ]),
    };

    const cache = createReportCache(client, 60);

    await cache.invalidate("test-user");

    const load = vi.fn().mockResolvedValue({
      statistics: {
        avg: 150,
      },
    });

    const result = await cache.getOrLoad("test-user", "daily", DATE, load);

    expect(client.eval).not.toHaveBeenCalled();

    expect(result.statistics.avg).toBe(150);
  });
});

// These tests use the actual Docker Redis service.
describe.skipIf(!enabled)(
  "Docker Redis report caching",

  () => {
    let client;

    let cache;

    const userIds = [];

    function testUser() {
      const id = `test-${randomUUID()}`;

      userIds.push(id);

      return id;
    }

    beforeAll(async () => {
      const url = new URL(process.env.REDIS_URL || "");

      if (url.hostname !== "redis" || process.env.NODE_ENV !== "development") {
        throw new Error("Redis integration tests require Docker Redis.");
      }

      client = new Redis(url.toString(), {
        lazyConnect: true,

        enableOfflineQueue: false,

        connectTimeout: 2000,

        commandTimeout: 1000,

        maxRetriesPerRequest: 0,

        retryStrategy: () => null,
      });

      client.on("error", () => {});

      await client.connect();

      expect(await client.ping()).toBe("PONG");

      cache = createReportCache(client, 60);
    });

    afterAll(async () => {
      if (!client) return;

      try {
        if (client.status === "ready") {
          for (const id of userIds) {
            await client.del(reportCacheKey(id));
          }
        }
      } finally {
        client.disconnect();
      }
    });

    it("returns the cached report on repeated requests", async () => {
      const userId = testUser();

      const load = vi.fn().mockResolvedValue({
        statistics: {
          count: 2,
          avg: 120,
        },
      });

      const first = await cache.getOrLoad(userId, "daily", DATE, load);

      const second = await cache.getOrLoad(userId, "daily", DATE, load);

      expect(first).toEqual(second);

      expect(load).toHaveBeenCalledTimes(1);
    });

    it("isolates users, report types and selected dates", async () => {
      const userA = testUser();

      const userB = testUser();

      await cache.getOrLoad(userA, "daily", DATE, async () => ({ avg: 100 }));

      const otherUser = await cache.getOrLoad(
        userB,
        "daily",
        DATE,
        async () => ({ avg: 200 }),
      );

      const otherReport = await cache.getOrLoad(
        userA,
        "monthly",
        DATE,
        async () => ({ avg: 150 }),
      );

      const otherDate = await cache.getOrLoad(
        userA,
        "daily",
        "2024-03-16",
        async () => ({ avg: 175 }),
      );

      expect(otherUser.avg).toBe(200);

      expect(otherReport.avg).toBe(150);

      expect(otherDate.avg).toBe(175);

      const original = await cache.getOrLoad(
        userA,
        "daily",
        DATE,
        async () => ({ avg: 999 }),
      );

      expect(original.avg).toBe(100);
    });

    it("invalidates all cached reports for one user only", async () => {
      const userA = testUser();

      const userB = testUser();

      for (const type of ["daily", "mtd", "monthly"]) {
        await cache.getOrLoad(userA, type, DATE, async () => ({ avg: 100 }));
      }

      await cache.getOrLoad(userB, "daily", DATE, async () => ({ avg: 200 }));

      await cache.invalidate(userA);

      expect(await client.exists(reportCacheKey(userA))).toBe(0);

      expect(await client.exists(reportCacheKey(userB))).toBe(1);

      const fresh = await cache.getOrLoad(userA, "daily", DATE, async () => ({
        avg: 150,
      }));

      expect(fresh.avg).toBe(150);
    });

    it("prevents an outdated concurrent result from overwriting fresh cache", async () => {
      const userId = testUser();

      let notifyStarted;

      let finishOldRequest;

      const started = new Promise((resolve) => {
        notifyStarted = resolve;
      });

      const oldRequest = cache.getOrLoad(
        userId,
        "daily",
        DATE,

        () => {
          return new Promise((resolve) => {
            finishOldRequest = resolve;

            notifyStarted();
          });
        },
      );

      // Wait until the older report has a generation.
      await started;

      // Simulate a successful reading modification.
      await cache.invalidate(userId);

      const fresh = await cache.getOrLoad(userId, "daily", DATE, async () => ({
        avg: 150,
      }));

      expect(fresh.avg).toBe(150);

      // The original request finishes later.
      finishOldRequest({ avg: 100 });

      await oldRequest;

      const result = await cache.getOrLoad(userId, "daily", DATE, async () => ({
        avg: 999,
      }));

      // The fresh cache must remain unchanged.
      expect(result.avg).toBe(150);
    });

    it("automatically expires cached reports", async () => {
      const userId = testUser();

      const shortCache = createReportCache(client, 1);

      const load = vi
        .fn()
        .mockResolvedValueOnce({
          avg: 100,
        })
        .mockResolvedValueOnce({
          avg: 150,
        });

      const first = await shortCache.getOrLoad(userId, "daily", DATE, load);

      expect(first.avg).toBe(100);

      expect(await client.exists(reportCacheKey(userId))).toBe(1);

      // Wait for Redis expiration.
      await new Promise((resolve) => {
        setTimeout(resolve, 1300);
      });

      expect(await client.exists(reportCacheKey(userId))).toBe(0);

      const second = await shortCache.getOrLoad(userId, "daily", DATE, load);

      expect(second.avg).toBe(150);

      expect(load).toHaveBeenCalledTimes(2);
    });
  },
);
