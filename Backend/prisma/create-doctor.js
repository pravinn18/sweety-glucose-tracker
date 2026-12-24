import "dotenv/config";

import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

class InputError extends Error {}

const doctorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(100, "Name cannot exceed 100 characters."),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(255)
    .pipe(z.email("Please enter a valid email address.")),

  password: z
    .string()
    .min(12, "Password must contain at least 12 characters.")
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Password cannot exceed 72 bytes.",
    ),
});

async function main() {
  // Restrict this command to the development environment.
  if (process.env.NODE_ENV !== "development") {
    throw new InputError("Doctor provisioning is only allowed in development.");
  }

  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new InputError("Please run this command in an interactive terminal.");
  }

  let muted = false;

  // Hide password input without installing additional packages.
  const terminalOutput = new Writable({
    write(chunk, encoding, callback) {
      if (muted) {
        callback();
        return;
      }

      process.stdout.write(chunk, encoding, callback);
    },
  });

  terminalOutput.isTTY = true;
  terminalOutput.columns = process.stdout.columns || 80;

  const rl = createInterface({
    input: process.stdin,
    output: terminalOutput,
    terminal: true,
    historySize: 0,
  });

  const controller = new AbortController();

  rl.on("SIGINT", () => {
    controller.abort();
  });

  const ask = (question) =>
    rl.question(question, {
      signal: controller.signal,
    });

  const askPassword = async (question) => {
    process.stdout.write(question);

    muted = true;

    try {
      return await ask("");
    } finally {
      muted = false;
      process.stdout.write("\n");
    }
  };

  try {
    console.log("\n================================");
    console.log(" SWEETY - CREATE DOCTOR ACCOUNT");
    console.log("================================\n");

    const name = await ask("Doctor name: ");
    const email = await ask("Doctor email: ");

    const password = await askPassword("Doctor password: ");

    const confirmPassword = await askPassword("Confirm password: ");

    if (password !== confirmPassword) {
      throw new InputError("Passwords do not match.");
    }

    const validation = doctorSchema.safeParse({
      name,
      email,
      password,
    });

    if (!validation.success) {
      throw new InputError(
        validation.error.issues.map((issue) => issue.message).join("\n"),
      );
    }

    const doctorData = validation.data;

    // Prevent overwriting or promoting an existing account.
    const existingUser = await prisma.user.findFirst({
      where: {
        email: {
          equals: doctorData.email,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      throw new InputError("An account with this email already exists.");
    }

    console.log("\nAccount details:");
    console.log("Name:", doctorData.name);
    console.log("Email:", doctorData.email);
    console.log("Role: DOCTOR");

    const confirmation = await ask("\nCreate this doctor account? (yes/no): ");

    if (confirmation.trim().toLowerCase() !== "yes") {
      console.log("\nDoctor account creation cancelled.");
      return;
    }

    const passwordHash = await bcrypt.hash(doctorData.password, SALT_ROUNDS);

    const doctor = await prisma.user.create({
      data: {
        name: doctorData.name,
        email: doctorData.email,
        passwordHash,
        role: "DOCTOR",
      },

      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    console.log("\n================================");
    console.log(" Doctor created successfully!");
    console.log("================================");

    console.table(doctor);

    console.log("\nThe doctor can now log in to Sweety.");

    console.log("Patient permission is required before accessing reports.\n");
  } finally {
    rl.close();
  }
}

main()
  .catch((error) => {
    if (error.name === "AbortError") {
      console.log("\nDoctor account creation cancelled.");
      return;
    }

    if (error.code === "P2002") {
      console.error("\nAn account with this email already exists.");
    } else if (error instanceof InputError) {
      console.error("\nDoctor creation failed:", error.message);
    } else {
      console.error(
        "\nDoctor creation failed. Check the database connection and configuration.",
        error.code || error.name,
      );
    }

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
