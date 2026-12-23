import Redis from "ioredis";

import { env } from "./env.js";

export const redis = env.REDIS_URL
  ? new Redis(env.REDIS_URL, {
      lazyConnect: true,

      enableOfflineQueue: false,

      maxRetriesPerRequest: 0,

      connectTimeout: 2000,

      commandTimeout: 500,

      retryStrategy: (attempt) => {
        return Math.min(attempt * 200, 2000);
      },
    })
  : null;

let connectionErrorReported = false;

if (redis) {
  redis.on("ready", () => {
    connectionErrorReported = false;

    console.log("Redis report cache connected");
  });

  redis.on("error", () => {
    if (!connectionErrorReported) {
      console.warn("Redis unavailable. Reports will use PostgreSQL.");

      connectionErrorReported = true;
    }
  });
}

export const connectRedis = () => {
  if (!redis || redis.status !== "wait") {
    return;
  }

  void redis.connect().catch(() => {
    // Redis is optional.
    // ioredis can retry the connection automatically.
  });
};

export const disconnectRedis = () => {
  redis?.disconnect();
};
