import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";

import request from "supertest";
import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";

const runDockerTests = process.env.SWEETY_DOCKER_TESTS === "1";

describe.runIf(runDockerTests)("Doctor role and patient access", () => {
  let app;
  let prisma;

  let patient;
  let otherPatient;
  let doctor;
  let otherDoctor;

  let patientAgent;
  let otherPatientAgent;
  let doctorAgent;
  let otherDoctorAgent;

  let reading;
  let today;

  let origin;

  const runId = randomUUID();

  const password = "DoctorTest@123";

  const emails = {
    patient: `patient-${runId}@example.com`,
    otherPatient: `patient2-${runId}@example.com`,
    doctor: `doctor-${runId}@example.com`,
    otherDoctor: `doctor2-${runId}@example.com`,
    registration: `signup-${runId}@example.com`,
  };

  const login = async (email) => {
    const agent = request.agent(app);

    const response = await agent
      .post("/api/auth/login")
      .set("Origin", origin)
      .send({
        email,
        password,
      });

    expect(response.status).toBe(200);

    return agent;
  };

  const grantAccess = (agent = patientAgent, email = doctor.email) => {
    return agent
      .post("/api/patient/doctors")
      .set("Origin", origin)
      .send({ email });
  };

  const requestReport = (
    type = "daily",
    patientId = patient.id,
    agent = doctorAgent,
  ) => {
    return agent
      .get(`/api/doctor/patients/${patientId}/reports/${type}`)
      .set("Origin", origin)
      .query({
        date: today,
      });
  };

  beforeAll(async () => {
    // Safety guard: never execute these integration
    // tests against the Neon development database.
    const databaseUrl = new URL(process.env.DATABASE_URL);

    if (databaseUrl.hostname !== "db" || databaseUrl.pathname !== "/sweety") {
      throw new Error(
        "Doctor integration tests require the local Docker database.",
      );
    }

    const appModule = await import("../src/app.js");

    const prismaModule = await import("../src/config/prisma.js");

    const dateModule = await import("../src/utils/date.js");

    app = appModule.default;
    prisma = prismaModule.prisma;

    today = dateModule.getTodayDateString();

    origin = process.env.CLIENT_URL || "http://localhost:8080";

    const passwordHash = await bcrypt.hash(password, 12);

    const createUser = (name, email, role) => {
      return prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role,
        },
      });
    };

    patient = await createUser("Test Patient", emails.patient, "PATIENT");

    otherPatient = await createUser(
      "Other Test Patient",
      emails.otherPatient,
      "PATIENT",
    );

    doctor = await createUser("Test Doctor", emails.doctor, "DOCTOR");

    otherDoctor = await createUser(
      "Other Test Doctor",
      emails.otherDoctor,
      "DOCTOR",
    );

    reading = await prisma.reading.create({
      data: {
        userId: patient.id,
        date: new Date(`${today}T00:00:00.000Z`),
        slot: "MORNING_FASTING",
        value: 110,
      },
    });

    patientAgent = await login(patient.email);

    otherPatientAgent = await login(otherPatient.email);

    doctorAgent = await login(doctor.email);

    otherDoctorAgent = await login(otherDoctor.email);
  }, 30000);

  beforeEach(async () => {
    // Reset only assignments belonging to test users.
    await prisma.doctorPatient.deleteMany({
      where: {
        patientId: {
          in: [patient.id, otherPatient.id],
        },
      },
    });
  });

  afterAll(async () => {
    if (prisma) {
      // Remove only accounts created by this test run.
      // Cascading relations remove their test records.
      await prisma.user.deleteMany({
        where: {
          email: {
            in: Object.values(emails),
          },
        },
      });

      await prisma.$disconnect();
    }
  });

  it("rejects unauthenticated doctor requests", async () => {
    const response = await request(app)
      .get("/api/doctor/patients")
      .set("Origin", origin);

    expect(response.status).toBe(401);
  });

  it("returns the authenticated user's doctor role", async () => {
    const response = await doctorAgent
      .get("/api/auth/me")
      .set("Origin", origin);

    expect(response.status).toBe(200);

    const user = response.body.data?.user ?? response.body.data;

    expect(user.role).toBe("DOCTOR");

    expect(user).not.toHaveProperty("passwordHash");
  });

  it("prevents public registration as a doctor", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .set("Origin", origin)
      .send({
        name: "Public Test Registration",
        email: emails.registration,
        password,
        role: "DOCTOR",
      });

    const registeredUser = await prisma.user.findUnique({
      where: {
        email: emails.registration,
      },
    });

    if ([200, 201].includes(response.status)) {
      expect(registeredUser.role).toBe("PATIENT");
    } else {
      expect([400, 422]).toContain(response.status);

      expect(registeredUser).toBeNull();
    }
  });

  it("denies patients access to doctor endpoints", async () => {
    const response = await patientAgent
      .get("/api/doctor/patients")
      .set("Origin", origin);

    expect(response.status).toBe(403);
  });

  it("denies doctors access to patient management endpoints", async () => {
    const response = await doctorAgent
      .get("/api/patient/doctors")
      .set("Origin", origin);

    expect(response.status).toBe(403);
  });

  it("rejects an assignment to a non-doctor account", async () => {
    const response = await grantAccess(patientAgent, otherPatient.email);

    expect(response.status).toBe(404);
  });

  it("grants access and prevents duplicate doctor assignments", async () => {
    const first = await grantAccess();

    const second = await grantAccess();

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);

    const count = await prisma.doctorPatient.count({
      where: {
        patientId: patient.id,
        doctorId: doctor.id,
      },
    });

    expect(count).toBe(1);
  });

  it("lists only the doctor's assigned patients", async () => {
    await grantAccess();

    const response = await doctorAgent
      .get("/api/doctor/patients")
      .set("Origin", origin);

    expect(response.status).toBe(200);

    const patients = response.body.data;

    expect(patients).toHaveLength(1);
    expect(patients[0].id).toBe(patient.id);

    expect(patients.some((item) => item.id === otherPatient.id)).toBe(false);

    expect(patients[0]).not.toHaveProperty("passwordHash");
  });

  it("denies an unassigned doctor access to a patient report", async () => {
    await grantAccess();

    const response = await requestReport("daily", patient.id, otherDoctorAgent);

    expect(response.status).toBe(403);
  });

  it("allows access to assigned patient reports", async () => {
    await grantAccess();

    const daily = await requestReport("daily");

    expect(daily.status).toBe(200);

    expect(daily.body.data.statistics.count).toBe(1);
    expect(daily.body.data.statistics.avg).toBe(110);

    const mtd = await requestReport("mtd");

    expect(mtd.status).toBe(200);
    expect(mtd.body.data.statistics.count).toBe(1);

    const monthly = await requestReport("monthly");

    expect(monthly.status).toBe(200);
    expect(monthly.body.data.statistics.count).toBe(0);
  });

  it("prevents doctors from modifying patient readings", async () => {
    await grantAccess();

    const response = await doctorAgent
      .patch(`/api/readings/${reading.id}`)
      .set("Origin", origin)
      .send({
        value: 200,
      });

    expect(response.status).toBe(403);

    const unchanged = await prisma.reading.findUnique({
      where: {
        id: reading.id,
      },
    });

    expect(unchanged.value).toBe(110);
  });

  it("prevents another patient from revoking an assignment", async () => {
    await grantAccess();

    const response = await otherPatientAgent
      .delete(`/api/patient/doctors/${doctor.id}`)
      .set("Origin", origin);

    expect(response.status).toBe(404);

    const report = await requestReport();

    expect(report.status).toBe(200);
  });

  it("revokes access even when a patient report is cached", async () => {
    await grantAccess();

    // Request the report twice to exercise the cache.
    const first = await requestReport();
    const second = await requestReport();

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);

    const revoke = await patientAgent
      .delete(`/api/patient/doctors/${doctor.id}`)
      .set("Origin", origin);

    expect(revoke.status).toBe(200);

    const denied = await requestReport();

    expect(denied.status).toBe(403);
  });
});
