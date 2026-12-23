import { describe, it, expect, vi } from "vitest";

import {
  getReminderDate,
  collectReminderSummary,
} from "../src/utils/reminder.js";

/**
 * Creates a mock Prisma client.
 * No real database connection is required.
 */
function createMockPrisma(users, readingCounts = {}) {
  return {
    user: {
      findMany: vi.fn(async ({ where, take }) => {
        const lastId = where?.id?.gt;

        return users
          .filter(({ id }) => !lastId || id > lastId)
          .sort((a, b) => a.id.localeCompare(b.id))
          .slice(0, take);
      }),
    },

    reading: {
      groupBy: vi.fn(async ({ where }) => {
        return where.userId.in
          .filter((userId) => (readingCounts[userId] ?? 0) > 0)
          .map((userId) => ({
            userId,
            _count: {
              _all: readingCounts[userId],
            },
          }));
      }),
    },
  };
}

describe("Daily reminder service", () => {
  const date = "2026-12-23";

  it("identifies users with fewer than four readings", async () => {
    const users = [
      { id: "user-1" },
      { id: "user-2" },
      { id: "user-3" },
      { id: "user-4" },
    ];

    const prisma = createMockPrisma(users, {
      "user-1": 0,
      "user-2": 1,
      "user-3": 3,
      "user-4": 4,
    });

    const onReminder = vi.fn();

    const result = await collectReminderSummary(prisma, date, { onReminder });

    expect(result).toMatchObject({
      date,
      usersChecked: 4,
      reminders: 3,
      completedUsers: 1,
    });

    expect(onReminder.mock.calls.map(([userId]) => userId)).toEqual([
      "user-1",
      "user-2",
      "user-3",
    ]);
  });

  it("does not remind users who completed all four readings", async () => {
    const prisma = createMockPrisma([{ id: "user-1" }], { "user-1": 4 });

    const onReminder = vi.fn();

    const result = await collectReminderSummary(prisma, date, { onReminder });

    expect(result).toMatchObject({
      usersChecked: 1,
      reminders: 0,
      completedUsers: 1,
    });

    expect(onReminder).not.toHaveBeenCalled();
  });

  it("handles an empty user database", async () => {
    const prisma = createMockPrisma([]);

    const result = await collectReminderSummary(prisma, date);

    expect(result).toMatchObject({
      usersChecked: 0,
      reminders: 0,
      completedUsers: 0,
    });

    expect(prisma.reading.groupBy).not.toHaveBeenCalled();
  });

  it("processes users in multiple batches", async () => {
    const users = [
      { id: "user-1" },
      { id: "user-2" },
      { id: "user-3" },
      { id: "user-4" },
      { id: "user-5" },
    ];

    const prisma = createMockPrisma(users, {
      "user-1": 4,
      "user-2": 3,
      "user-3": 4,
      "user-4": 2,
      "user-5": 1,
    });

    const onReminder = vi.fn();

    const result = await collectReminderSummary(prisma, date, {
      batchSize: 2,
      onReminder,
    });

    expect(result).toMatchObject({
      usersChecked: 5,
      reminders: 3,
      completedUsers: 2,
    });

    expect(prisma.user.findMany.mock.calls.length).toBeGreaterThanOrEqual(3);

    expect(onReminder.mock.calls.map(([userId]) => userId)).toEqual([
      "user-2",
      "user-4",
      "user-5",
    ]);
  });

  it("uses the correct calendar date for the configured timezone", () => {
    const timestamp = new Date("2026-12-23T19:00:00.000Z");

    expect(getReminderDate(timestamp, "Asia/Kolkata")).toBe("2026-12-24");

    expect(getReminderDate(timestamp, "UTC")).toBe("2026-12-23");
  });
});
