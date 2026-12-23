import { Queue } from "bullmq";

import { env } from "../config/env.js";

export const REMINDER_QUEUE = "sweety-reminders";

export const REMINDER_JOB = "daily-reminder";

export const REMINDER_SCHEDULER = "daily-reminder-v1";

export const reminderJobOptions = {
  attempts: 3,

  backoff: {
    type: "exponential",
    delay: 1000,
  },

  removeOnComplete: {
    age: 24 * 60 * 60,
    count: 100,
  },

  removeOnFail: {
    age: 7 * 24 * 60 * 60,
    count: 100,
  },
};

export function getQueueConnection(isWorker = false) {
  if (!env.QUEUE_REDIS_URL) {
    throw new Error("QUEUE_REDIS_URL is required for reminder jobs.");
  }

  const url = new URL(env.QUEUE_REDIS_URL);

  if (!["redis:", "rediss:"].includes(url.protocol) || !url.hostname) {
    throw new Error("Invalid QUEUE_REDIS_URL.");
  }

  const db = Number(url.pathname.slice(1) || 0);

  if (!Number.isInteger(db) || db < 0) {
    throw new Error("Invalid Redis database number.");
  }

  return {
    host: url.hostname,

    port: Number(url.port || 6379),

    db,

    ...(url.username
      ? {
          username: decodeURIComponent(url.username),
        }
      : {}),

    ...(url.password
      ? {
          password: decodeURIComponent(url.password),
        }
      : {}),

    ...(url.protocol === "rediss:"
      ? {
          tls: {},
        }
      : {}),

    connectTimeout: 2000,

    maxRetriesPerRequest: isWorker ? null : 1,
  };
}

export function createReminderQueue() {
  return new Queue(
    REMINDER_QUEUE,

    {
      connection: getQueueConnection(),

      defaultJobOptions: reminderJobOptions,
    },
  );
}
