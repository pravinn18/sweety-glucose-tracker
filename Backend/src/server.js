import app from "./app.js";

import { env } from "./config/env.js";

import { prisma } from "./config/prisma.js";

import { connectRedis, disconnectRedis } from "./config/redis.js";

let server;

let shuttingDown = false;

const startServer = async () => {
  try {
    await prisma.$connect();

    console.log("PostgreSQL connected successfully");

    // Connect to Redis in the background.
    // The API can start even if Redis is unavailable.
    connectRedis();

    server = app.listen(
      env.PORT,
      "0.0.0.0",

      () => {
        console.log(`Sweety API running at http://localhost:${env.PORT}`);

        console.log(`Environment: ${env.NODE_ENV}`);
      },
    );

    server.on("error", async (error) => {
      console.error("Server error:", error);

      disconnectRedis();

      await prisma.$disconnect();

      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start server:", error);

    disconnectRedis();

    await prisma.$disconnect();

    process.exit(1);
  }
};

const shutdown = async (signal) => {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  const timeout = setTimeout(() => {
    process.exit(1);
  }, 10000);

  timeout.unref();

  if (server) {
    server.close(async () => {
      try {
        disconnectRedis();

        await prisma.$disconnect();

        clearTimeout(timeout);

        process.exit(0);
      } catch (error) {
        console.error(error);

        process.exit(1);
      }
    });
  } else {
    disconnectRedis();

    await prisma.$disconnect();

    clearTimeout(timeout);

    process.exit(0);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));

process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
