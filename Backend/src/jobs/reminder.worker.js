import { Worker } from "bullmq";

import { createHash } from "node:crypto";

import { env } from "../config/env.js";

import { prisma } from "../config/prisma.js";

import { getReminderDate, collectReminderSummary } from "../utils/reminder.js";

import {
  REMINDER_QUEUE,
  REMINDER_JOB,
  REMINDER_SCHEDULER,
  reminderJobOptions,
  getQueueConnection,
  createReminderQueue,
} from "./reminder.queue.js";

let worker;

let queue;

let shuttingDown = false;

// Avoid printing actual user IDs in reminder logs.
function getAccountReference(userId) {
  return createHash("sha256").update(userId).digest("hex").slice(0, 12);
}

// Process one background reminder job.
async function processReminder(job) {
  if (job.name !== REMINDER_JOB) {
    throw new Error("Unknown reminder job.");
  }

  const date = getReminderDate(new Date(), env.APP_TIMEZONE);

  const summary = await collectReminderSummary(
    prisma,

    date,

    {
      onReminder: (userId) => {
        const account = getAccountReference(userId);

        console.log(
          `[REMINDER] ${date} | Account ${account} | Daily reading slots incomplete`,
        );
      },
    },
  );

  console.log("[REMINDER SUMMARY]", JSON.stringify(summary));

  return summary;
}

// Start the queue, scheduler and worker.
async function startWorker() {
  await prisma.$connect();

  console.log("Reminder worker connected to PostgreSQL");

  queue = createReminderQueue();

  queue.on("error", () => {
    console.warn("Reminder queue connection unavailable");
  });

  await queue.waitUntilReady();

  // The same scheduler ID is reused on restart.
  await queue.upsertJobScheduler(
    REMINDER_SCHEDULER,

    {
      pattern: env.REMINDER_CRON,

      tz: env.APP_TIMEZONE,
    },

    {
      name: REMINDER_JOB,

      data: {},

      opts: reminderJobOptions,
    },
  );

  worker = new Worker(
    REMINDER_QUEUE,

    processReminder,

    {
      connection: getQueueConnection(true),

      concurrency: 1,
    },
  );

  worker.on("completed", (job) => {
    console.log(`Reminder job ${job.id} completed`);
  });

  worker.on("failed", (job, error) => {
    console.error(
      `Reminder job ${job?.id ?? "unknown"} failed:`,
      error.message,
    );
  });

  worker.on("error", () => {
    console.warn("Reminder worker connection error");
  });

  await worker.waitUntilReady();

  console.log("Sweety reminder worker is running");

  console.log(`Reminder schedule: ${env.REMINDER_CRON}`);

  console.log(`Reminder timezone: ${env.APP_TIMEZONE}`);
}

// Graceful shutdown
async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log(`${signal}: stopping reminder worker`);

  const timeout = setTimeout(() => {
    process.exit(1);
  }, 20000);

  timeout.unref();

  try {
    await worker?.close();

    await queue?.close();

    await prisma.$disconnect();

    clearTimeout(timeout);

    process.exit(exitCode);
  } catch (error) {
    console.error("Reminder shutdown failed:", error.message);

    process.exit(1);
  }
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

startWorker().catch((error) => {
  console.error("Failed to start reminder worker:", error.message);

  void shutdown("STARTUP_ERROR", 1);
});
