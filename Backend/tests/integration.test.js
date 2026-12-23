import { describe, it, expect, beforeAll, afterAll } from "vitest";

import request from "supertest";
import bcrypt from "bcrypt";

import { PrismaClient } from "@prisma/client";
import { randomUUID } from "node:crypto";

const enabled = process.env.SWEETY_DOCKER_TESTS === "1";

const BASE_URL = "http://127.0.0.1:5000";

const ORIGIN = "http://localhost:8080";

const PASSWORD = "SweetyTest@1234";

const api = request(BASE_URL);

const slots = [
  "MORNING_FASTING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];

const createdUsers = [];

let prisma;

let agentA;
let agentB;

let userA;

// Ensure tests cannot run against the Neon database
async function verifyDockerDatabase() {
  const databaseUrl = new URL(process.env.DATABASE_URL || "");

  if (
    databaseUrl.hostname !== "db" ||
    databaseUrl.pathname !== "/sweety" ||
    process.env.NODE_ENV !== "development" ||
    process.env.CLIENT_URL !== ORIGIN
  ) {
    throw new Error("Integration tests must run inside Sweety Docker Compose.");
  }

  prisma = new PrismaClient();

  const result = await prisma.$queryRaw`
    SELECT current_database() AS name
  `;

  if (result[0]?.name !== "sweety") {
    throw new Error("Unexpected database connection.");
  }
}

// Register and authenticate a temporary user
async function createTestUser(agent, name) {
  const email = `test-${randomUUID()}@sweety.example`;

  const response = await agent
    .post("/api/auth/register")
    .set("Origin", ORIGIN)
    .send({
      name,
      email,
      password: PASSWORD,
    });

  expect(response.status).toBe(201);

  const user = response.body.data?.user ?? response.body.data;

  expect(user.id).toBeTruthy();

  createdUsers.push({
    id: user.id,
    email,
  });

  const login = await agent.post("/api/auth/login").set("Origin", ORIGIN).send({
    email,
    password: PASSWORD,
  });

  expect(login.status).toBe(200);

  return {
    ...user,
    email,
  };
}

// Add a reading
function addReading(agent, date, slot, value) {
  return agent.post("/api/readings").set("Origin", ORIGIN).send({
    date,
    slot,
    value,
  });
}

// Retrieve and validate report statistics
function expectStatistics(report, expected) {
  expect(report.statistics.count).toBe(expected.count);

  expect(Number(report.statistics.min)).toBe(expected.min);

  expect(Number(report.statistics.max)).toBe(expected.max);

  expect(Number(report.statistics.avg)).toBe(expected.avg);
}

// Skip mutation tests outside Docker
describe.skipIf(!enabled)(
  "Sweety API integration",

  () => {
    beforeAll(async () => {
      await verifyDockerDatabase();

      agentA = request.agent(BASE_URL);
      agentB = request.agent(BASE_URL);

      userA = await createTestUser(agentA, "Test Patient A");

      await createTestUser(agentB, "Test Patient B");
    });

    afterAll(async () => {
      if (!prisma) return;

      try {
        // Delete only the exact users created by this suite.
        // Their readings are removed by the cascade relation.
        for (const user of createdUsers) {
          await prisma.user.deleteMany({
            where: {
              id: user.id,
              email: user.email,
            },
          });
        }
      } finally {
        await prisma.$disconnect();
      }
    });

    // AUTHENTICATION

    it("stores a hashed password", async () => {
      const storedUser = await prisma.user.findUnique({
        where: {
          email: userA.email,
        },
      });

      expect(storedUser.passwordHash).not.toBe(PASSWORD);

      expect(await bcrypt.compare(PASSWORD, storedUser.passwordHash)).toBe(
        true,
      );
    });

    it("restores the authenticated session", async () => {
      const response = await agentA.get("/api/auth/me");

      expect(response.status).toBe(200);

      const user = response.body.data?.user ?? response.body.data;

      expect(user.id).toBe(userA.id);

      expect(user).not.toHaveProperty("passwordHash");

      expect(user).not.toHaveProperty("password");
    });

    it("rejects an incorrect password", async () => {
      const response = await api
        .post("/api/auth/login")
        .set("Origin", ORIGIN)
        .send({
          email: userA.email,
          password: "WrongPassword@123",
        });

      expect(response.status).toBe(401);
    });

    it("sets an HTTP-only authentication cookie", async () => {
      const response = await api
        .post("/api/auth/login")
        .set("Origin", ORIGIN)
        .send({
          email: userA.email,
          password: PASSWORD,
        });

      expect(response.status).toBe(200);

      const cookies = response.headers["set-cookie"] || [];

      expect(cookies.some((cookie) => /HttpOnly/i.test(cookie))).toBe(true);
    });

    // READING CRUD

    it("creates, retrieves, updates and deletes a reading", async () => {
      const created = await addReading(
        agentA,
        "2024-04-01",
        "MORNING_FASTING",
        100,
      );

      expect(created.status).toBe(201);

      const id = created.body.data.id;

      expect(id).toBeTruthy();

      expect(created.body.data.value).toBe(100);

      const retrieved = await agentA.get(`/api/readings/${id}`);

      expect(retrieved.status).toBe(200);

      const updated = await agentA
        .patch(`/api/readings/${id}`)
        .set("Origin", ORIGIN)
        .send({
          date: "2024-04-01",
          slot: "MORNING_FASTING",
          value: 115,
        });

      expect(updated.status).toBe(200);
      expect(updated.body.data.value).toBe(115);

      const removed = await agentA
        .delete(`/api/readings/${id}`)
        .set("Origin", ORIGIN);

      expect([200, 204]).toContain(removed.status);

      const missing = await agentA.get(`/api/readings/${id}`);

      expect(missing.status).toBe(404);
    });

    // VALIDATION

    it.each([
      [
        "missing value",
        {
          date: "2024-04-02",
          slot: "MORNING_FASTING",
        },
        "Please enter a glucose value.",
      ],
      [
        "value below minimum",
        {
          date: "2024-04-02",
          slot: "MORNING_FASTING",
          value: 39,
        },
        "Value must be between 40 and 600 mg/dl.",
      ],
      [
        "value above maximum",
        {
          date: "2024-04-02",
          slot: "MORNING_FASTING",
          value: 601,
        },
        "Value must be between 40 and 600 mg/dl.",
      ],
      [
        "decimal value",
        {
          date: "2024-04-02",
          slot: "MORNING_FASTING",
          value: 100.5,
        },
        "Glucose value must be a whole number.",
      ],
      [
        "future date",
        {
          date: "2099-01-01",
          slot: "MORNING_FASTING",
          value: 100,
        },
        "Date cannot be in the future.",
      ],
    ])(
      "rejects %s",

      async (_name, payload, message) => {
        const response = await agentA
          .post("/api/readings")
          .set("Origin", ORIGIN)
          .send(payload);

        expect([400, 422]).toContain(response.status);

        expect(JSON.stringify(response.body)).toContain(message);
      },
    );

    it("rejects duplicate slots and a fifth daily reading", async () => {
      const date = "2024-04-03";

      const first = await addReading(agentA, date, "AFTER_LUNCH", 140);

      expect(first.status).toBe(201);

      const duplicate = await addReading(agentA, date, "AFTER_LUNCH", 145);

      expect([400, 409]).toContain(duplicate.status);

      expect(JSON.stringify(duplicate.body)).toContain(
        "You already have an After lunch reading for this date.",
      );

      for (const slot of slots) {
        if (slot === "AFTER_LUNCH") continue;

        const response = await addReading(agentA, date, slot, 120);

        expect(response.status).toBe(201);
      }

      const fifth = await addReading(agentA, date, "MORNING_FASTING", 110);

      expect([400, 409]).toContain(fifth.status);

      expect(JSON.stringify(fifth.body)).toContain(
        "You can add only 4 readings per day.",
      );

      const count = await prisma.reading.count({
        where: {
          userId: userA.id,
          date: new Date("2024-04-03T00:00:00Z"),
        },
      });

      expect(count).toBe(4);
    });

    it("prevents concurrent duplicate readings", async () => {
      const results = await Promise.all([
        addReading(agentA, "2024-04-04", "MORNING_FASTING", 100),

        addReading(agentA, "2024-04-04", "MORNING_FASTING", 105),
      ]);

      expect(
        results.filter((response) => response.status === 201),
      ).toHaveLength(1);

      expect(
        results.filter((response) => [400, 409].includes(response.status)),
      ).toHaveLength(1);
    });

    // USER ISOLATION

    it("prevents users from accessing another user's reading", async () => {
      const created = await addReading(
        agentA,
        "2024-04-05",
        "MORNING_FASTING",
        100,
      );

      expect(created.status).toBe(201);

      const id = created.body.data.id;

      const retrieved = await agentB.get(`/api/readings/${id}`);

      expect([403, 404]).toContain(retrieved.status);

      const updated = await agentB
        .patch(`/api/readings/${id}`)
        .set("Origin", ORIGIN)
        .send({
          date: "2024-04-05",
          slot: "MORNING_FASTING",
          value: 200,
        });

      expect([403, 404]).toContain(updated.status);

      const removed = await agentB
        .delete(`/api/readings/${id}`)
        .set("Origin", ORIGIN);

      expect([403, 404]).toContain(removed.status);

      const ownerReading = await agentA.get(`/api/readings/${id}`);

      expect(ownerReading.status).toBe(200);

      expect(ownerReading.body.data.value).toBe(100);

      const otherUserReadings = await agentB.get("/api/readings");

      expect(otherUserReadings.status).toBe(200);

      expect(
        otherUserReadings.body.data.some((reading) => reading.id === id),
      ).toBe(false);
    });

    // REPORT CALCULATIONS

    it("calculates daily, MTD and previous-month reports correctly", async () => {
      const fixtures = [
        // Outside previous month
        ["2024-01-31", slots[0], 400],

        // Previous month, including leap day
        ["2024-02-01", slots[0], 90],
        ["2024-02-29", slots[1], 160],
        ["2024-02-29", slots[2], 125],

        // Beginning of selected month
        ["2024-03-01", slots[0], 90],

        // Selected date
        ["2024-03-15", slots[0], 95],
        ["2024-03-15", slots[1], 138],
        ["2024-03-15", slots[2], 152],
        ["2024-03-15", slots[3], 121],

        // After selected date
        ["2024-03-16", slots[0], 500],
      ];

      for (const [date, slot, value] of fixtures) {
        const response = await addReading(agentA, date, slot, value);

        expect(response.status).toBe(201);
      }

      // Another user's reading must not affect reports.
      const other = await addReading(agentB, "2024-03-15", slots[0], 600);

      expect(other.status).toBe(201);

      const daily = await agentA.get("/api/reports/daily?date=2024-03-15");

      expect(daily.status).toBe(200);

      expectStatistics(daily.body.data, {
        min: 95,
        max: 152,
        avg: 126.5,
        count: 4,
      });

      expect(daily.body.data.readings).toHaveLength(4);

      const mtd = await agentA.get("/api/reports/mtd?date=2024-03-15");

      expect(mtd.status).toBe(200);

      expectStatistics(mtd.body.data, {
        min: 90,
        max: 152,
        avg: 119.2,
        count: 5,
      });

      const monthly = await agentA.get("/api/reports/monthly?date=2024-03-15");

      expect(monthly.status).toBe(200);

      expectStatistics(monthly.body.data, {
        min: 90,
        max: 160,
        avg: 125,
        count: 3,
      });

      expect(monthly.body.data.period).toMatchObject({
        startDate: "2024-02-01",
        endDate: "2024-02-29",
      });
    });

    it.each(["daily", "mtd", "monthly"])(
      "returns an empty %s report safely",

      async (type) => {
        const response = await agentA.get(
          `/api/reports/${type}?date=2024-10-01`,
        );

        expect(response.status).toBe(200);

        expect(response.body.data.statistics.count).toBe(0);

        expect(response.body.data.hasData).toBe(false);
      },
    );

    it("handles previous-month reports across a year boundary", async () => {
      const response = await addReading(agentA, "2023-12-31", slots[0], 105);

      expect(response.status).toBe(201);

      const monthly = await agentA.get("/api/reports/monthly?date=2024-01-15");

      expect(monthly.status).toBe(200);

      expect(monthly.body.data.period).toMatchObject({
        startDate: "2023-12-01",
        endDate: "2023-12-31",
      });

      expectStatistics(monthly.body.data, {
        min: 105,
        max: 105,
        avg: 105,
        count: 1,
      });
    });

    it("invalidates cached daily, MTD and monthly reports after reading changes", async () => {
      const date = "2024-08-01";

      const reportPaths = [
        "/api/reports/daily?date=2024-08-01",

        "/api/reports/mtd?date=2024-08-01",

        "/api/reports/monthly?date=2024-09-15",
      ];

      // Populate empty caches
      for (const path of reportPaths) {
        const response = await agentA.get(path);

        expect(response.status).toBe(200);

        expect(response.body.data.statistics.count).toBe(0);
      }

      // Create a reading
      const created = await addReading(agentA, date, "MORNING_FASTING", 100);

      expect(created.status).toBe(201);

      const id = created.body.data.id;

      // Every report must reflect the created reading
      for (const path of reportPaths) {
        const response = await agentA.get(path);

        expect(response.status).toBe(200);

        expect(response.body.data.statistics.count).toBe(1);

        expect(Number(response.body.data.statistics.avg)).toBe(100);
      }

      // Update the reading
      const updated = await agentA
        .patch(`/api/readings/${id}`)
        .set("Origin", ORIGIN)
        .send({
          date,
          slot: "MORNING_FASTING",
          value: 150,
        });

      expect(updated.status).toBe(200);

      // Every report must reflect the updated value
      for (const path of reportPaths) {
        const response = await agentA.get(path);

        expect(response.status).toBe(200);

        expect(Number(response.body.data.statistics.avg)).toBe(150);
      }

      // Delete the reading
      const removed = await agentA
        .delete(`/api/readings/${id}`)
        .set("Origin", ORIGIN);

      expect([200, 204]).toContain(removed.status);

      // Every report must become empty
      for (const path of reportPaths) {
        const response = await agentA.get(path);

        expect(response.status).toBe(200);

        expect(response.body.data.statistics.count).toBe(0);

        expect(response.body.data.hasData).toBe(false);
      }
    });

    // LOGOUT

    it("clears the authenticated session on logout", async () => {
      const session = request.agent(BASE_URL);

      await session
        .post("/api/auth/login")
        .set("Origin", ORIGIN)
        .send({
          email: userA.email,
          password: PASSWORD,
        })
        .expect(200);

      const logout = await session
        .post("/api/auth/logout")
        .set("Origin", ORIGIN);

      expect([200, 204]).toContain(logout.status);

      const me = await session.get("/api/auth/me");

      expect(me.status).toBe(401);
    });
  },
);
