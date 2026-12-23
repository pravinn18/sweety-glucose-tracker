import "dotenv/config";

import bcrypt from "bcrypt";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DOCTOR_EMAIL = "doctor@sweety.example";

const DOCTOR_PASSWORD = process.env.DEMO_DOCTOR_PASSWORD || "SweetyDoctor@123";

async function main() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Demo doctor seeding is only allowed in development.");
  }

  const passwordHash = await bcrypt.hash(DOCTOR_PASSWORD, 12);

  const doctor = await prisma.user.upsert({
    where: {
      email: DOCTOR_EMAIL,
    },

    update: {},

    create: {
      name: "Demo Doctor",
      email: DOCTOR_EMAIL,
      passwordHash,
      role: "DOCTOR",
    },
  });

  if (doctor.role !== "DOCTOR") {
    throw new Error(
      "An account with this email already exists without the doctor role.",
    );
  }

  const passwordMatches = await bcrypt.compare(
    DOCTOR_PASSWORD,
    doctor.passwordHash,
  );

  if (!passwordMatches) {
    throw new Error("The existing demo doctor has a different password.");
  }

  console.log("Demo doctor ready:", doctor.email);
  console.log("Role:", doctor.role);
}

main()
  .catch((error) => {
    console.error("Doctor seed failed:", error.message);

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
