import { Prisma } from "@prisma/client";

import { reportCache } from "./report-cache.service.js";

import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

import { toDatabaseDate } from "../utils/date.js";

import {
  MAX_DAILY_READINGS,
  getDuplicateSlotMessage,
  serializeReading,
} from "../utils/reading.js";

// Retry serializable transactions when concurrent
// requests cause a database write conflict.
const runTransaction = async (callback) => {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await prisma.$transaction(callback, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        maxWait: 10000,
        timeout: 15000,
      });
    } catch (error) {
      if (error.code !== "P2034") {
        throw error;
      }

      if (attempt === maxAttempts) {
        throw new AppError(
          "Another request modified your readings. Please try again.",
          409,
        );
      }
    }
  }
};

// Check the maximum daily reading limit
// and duplicate time slots.
const checkReadingRules = async (db, { userId, date, slot, excludeId }) => {
  const where = {
    userId,
    date,

    ...(excludeId
      ? {
          id: {
            not: excludeId,
          },
        }
      : {}),
  };

  const existingReadings = await db.reading.findMany({
    where,
    select: {
      slot: true,
    },
  });

  if (existingReadings.length >= MAX_DAILY_READINGS) {
    throw new AppError("You can add only 4 readings per day.", 409);
  }

  const duplicate = existingReadings.some((reading) => reading.slot === slot);

  if (duplicate) {
    throw new AppError(getDuplicateSlotMessage(slot), 409);
  }
};

// CREATE
export const createReading = async (userId, input) => {
  const date = toDatabaseDate(input.date);

  try {
    const reading = await runTransaction(async (tx) => {
      await checkReadingRules(tx, {
        userId,
        date,
        slot: input.slot,
      });

      return tx.reading.create({
        data: {
          userId,
          date,
          slot: input.slot,
          value: input.value,
        },
      });
    });

    await reportCache.invalidate(userId);

    return serializeReading(reading);
  } catch (error) {
    if (error.code === "P2002") {
      throw new AppError(getDuplicateSlotMessage(input.slot), 409);
    }

    throw error;
  }
};

// READ ALL
export const getReadings = async (userId, { date, page = 1, limit = 20 }) => {
  const where = {
    userId,

    ...(date
      ? {
          date: toDatabaseDate(date),
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [readings, total] = await prisma.$transaction(
    [
      prisma.reading.findMany({
        where,

        orderBy: [{ date: "desc" }, { slot: "asc" }, { id: "asc" }],

        skip,
        take: limit,
      }),

      prisma.reading.count({
        where,
      }),
    ],
    {
      isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
    },
  );

  return {
    readings: readings.map(serializeReading),

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

// READ ONE
export const getReadingById = async (userId, readingId) => {
  const reading = await prisma.reading.findFirst({
    where: {
      id: readingId,
      userId,
    },
  });

  if (!reading) {
    throw new AppError("Reading not found.", 404);
  }

  return serializeReading(reading);
};

// UPDATE
export const updateReading = async (userId, readingId, input) => {
  const reading = await runTransaction(async (tx) => {
    const existingReading = await tx.reading.findFirst({
      where: {
        id: readingId,
        userId,
      },
    });

    if (!existingReading) {
      throw new AppError("Reading not found.", 404);
    }

    const nextDate =
      input.date !== undefined
        ? toDatabaseDate(input.date)
        : existingReading.date;

    const nextSlot = input.slot ?? existingReading.slot;

    const nextValue = input.value ?? existingReading.value;

    await checkReadingRules(tx, {
      userId,
      date: nextDate,
      slot: nextSlot,
      excludeId: readingId,
    });

    try {
      return await tx.reading.update({
        where: {
          id: readingId,
          userId,
        },

        data: {
          date: nextDate,
          slot: nextSlot,
          value: nextValue,
        },
      });
    } catch (error) {
      if (error.code === "P2002") {
        throw new AppError(getDuplicateSlotMessage(nextSlot), 409);
      }

      if (error.code === "P2025") {
        throw new AppError("Reading not found.", 404);
      }

      throw error;
    }
  });

  await reportCache.invalidate(userId);

  return serializeReading(reading);
};

// DELETE
export const deleteReading = async (userId, readingId) => {
  const result = await prisma.reading.deleteMany({
    where: {
      id: readingId,
      userId,
    },
  });

  if (result.count === 0) {
    throw new AppError("Reading not found.", 404);
  }

  await reportCache.invalidate(userId);
};
