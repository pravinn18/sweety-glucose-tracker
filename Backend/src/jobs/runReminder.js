import { QueueEvents } from "bullmq";

import {
  REMINDER_QUEUE,
  REMINDER_JOB,
  createReminderQueue,
  getQueueConnection,
} from "./reminder.queue.js";

const queue = createReminderQueue();

const events = new QueueEvents(
  REMINDER_QUEUE,

  {
    connection: getQueueConnection(true),
  },
);

queue.on("error", () => {
  console.error("Reminder queue connection error");
});

events.on("error", () => {
  console.error("Reminder event connection error");
});

try {
  await events.waitUntilReady();

  const job = await queue.add(
    REMINDER_JOB,

    {
      source: "manual",
    },
  );

  console.log("Reminder job queued:", job.id);

  const result = await job.waitUntilFinished(events, 15000);

  console.log("Reminder job completed successfully");

  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error("Manual reminder job failed:", error.message);

  process.exitCode = 1;
} finally {
  await events.close();

  await queue.close();
}
