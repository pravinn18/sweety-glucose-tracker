// Return a date string in the application's timezone.
export function getReminderDate(
  timestamp = new Date(),
  timeZone = "Asia/Kolkata",
) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(timestamp);

  const dateParts = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
}

// Check users in batches and count their daily readings.
export async function collectReminderSummary(
  db,
  date,
  { batchSize = 100, onReminder = () => {} } = {},
) {
  const databaseDate = new Date(`${date}T00:00:00.000Z`);

  let lastUserId;

  let usersChecked = 0;

  let reminders = 0;

  let completedUsers = 0;

  while (true) {
    const users = await db.user.findMany({
      where: lastUserId
        ? {
            role: "PATIENT",
            id: {
              gt: lastUserId,
            },
          }
        : {},

      select: {
        id: true,
      },

      orderBy: {
        id: "asc",
      },

      take: batchSize,
      
    });

    if (users.length === 0) {
      break;
    }

    const userIds = users.map((user) => user.id);

    const readingCounts = await db.reading.groupBy({
      by: ["userId"],

      where: {
        date: databaseDate,

        userId: {
          in: userIds,
        },
      },

      _count: {
        _all: true,
      },
    });

    const countsByUser = new Map(
      readingCounts.map((reading) => [reading.userId, reading._count._all]),
    );

    for (const user of users) {
      const count = countsByUser.get(user.id) ?? 0;

      usersChecked += 1;

      if (count < 4) {
        reminders += 1;

        onReminder(user.id);
      } else {
        completedUsers += 1;
      }
    }

    lastUserId = users[users.length - 1].id;

    if (users.length < batchSize) {
      break;
    }
  }

  return {
    date,

    usersChecked,

    reminders,

    completedUsers,
  };
}
