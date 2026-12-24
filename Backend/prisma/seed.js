import "dotenv/config";

import bcrypt from "bcrypt";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@sweety.example";

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "SweetyDemo@123";

const TIMEZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";

function getTodayDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = Number(parts.find((part) => part.type === "year").value);

  const month = Number(parts.find((part) => part.type === "month").value);

  const day = Number(parts.find((part) => part.type === "day").value);

  return new Date(Date.UTC(year, month - 1, day));
}

async function main() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Demo seeding is only allowed in development.");
  }

  console.log("Starting Sweety database seed...");

  const today = getTodayDate();

  const year = today.getUTCFullYear();

  const month = today.getUTCMonth();

  const firstDayOfCurrentMonth = new Date(Date.UTC(year, month, 1));

  const firstDayOfPreviousMonth = new Date(Date.UTC(year, month - 1, 1));

  const lastDayOfPreviousMonth = new Date(Date.UTC(year, month, 0));

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const demoUser = await prisma.user.upsert({
    where: {
      email: DEMO_EMAIL,
    },

    update: {},

    create: {
      name: "Demo Patient",
      email: DEMO_EMAIL,
      passwordHash,
    },
  });

  const passwordMatches = await bcrypt.compare(
    DEMO_PASSWORD,
    demoUser.passwordHash,
  );

  if (!passwordMatches) {
    throw new Error("The existing demo account has a different password.");
  }

  console.log("Demo user ready:", demoUser.email);

  const readings = [
    {
      userId: demoUser.id,
      date: today,
      slot: "MORNING_FASTING",
      value: 95,
    },
    {
      userId: demoUser.id,
      date: today,
      slot: "AFTER_BREAKFAST",
      value: 138,
    },
    {
      userId: demoUser.id,
      date: today,
      slot: "AFTER_LUNCH",
      value: 152,
    },
    {
      userId: demoUser.id,
      date: today,
      slot: "AFTER_DINNER",
      value: 121,
    },
    {
      userId: demoUser.id,
      date: firstDayOfPreviousMonth,
      slot: "MORNING_FASTING",
      value: 90,
    },
    {
      userId: demoUser.id,
      date: firstDayOfPreviousMonth,
      slot: "AFTER_LUNCH",
      value: 160,
    },
    {
      userId: demoUser.id,
      date: lastDayOfPreviousMonth,
      slot: "AFTER_DINNER",
      value: 125,
    },
  ];

  if (firstDayOfCurrentMonth.getTime() !== today.getTime()) {
    readings.push(
      {
        userId: demoUser.id,
        date: firstDayOfCurrentMonth,
        slot: "MORNING_FASTING",
        value: 91,
      },
      {
        userId: demoUser.id,
        date: firstDayOfCurrentMonth,
        slot: "AFTER_BREAKFAST",
        value: 130,
      },
    );
  }

  const result = await prisma.reading.createMany({
    data: readings,
    skipDuplicates: true,
  });

  const totalReadings = await prisma.reading.count({
    where: {
      userId: demoUser.id,
    },
  });

  console.log("-----------------------------");

  console.log("Database seeded successfully!");

  console.log("New readings inserted:", result.count);

  console.log("Total demo readings:", totalReadings);

  console.log("Demo email:", DEMO_EMAIL);

  console.log("-----------------------------");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error.message);

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
