import { Prisma } from "@prisma/client";

import { prisma } from "../config/prisma.js";

import { toDateString } from "../utils/date.js";

import { serializeReading, SLOT_LABELS } from "../utils/reading.js";

import {
  REPORT_TYPES,
  getReportDateRange,
  formatReportRange,
  formatStatistics,
} from "../utils/report.js";

import { reportCache } from "./report-cache.service.js";

const REPORT_MESSAGES = {
  daily: "No readings found for this date.",

  mtd: "No readings found for this month-to-date period.",

  monthly: "No readings found for the previous month.",
};

// Existing PostgreSQL report calculation
const calculateReport = async (userId, type, selectedDate) => {
  const { startDate, endDate } = getReportDateRange(type, selectedDate);

  const where = {
    userId,

    date: {
      gte: startDate,
      lte: endDate,
    },
  };

  const [aggregate, readings] = await prisma.$transaction(
    [
      prisma.reading.aggregate({
        where,

        _min: {
          value: true,
        },

        _max: {
          value: true,
        },

        _avg: {
          value: true,
        },

        _count: {
          _all: true,
        },
      }),

      prisma.reading.findMany({
        where,

        orderBy: [{ date: "asc" }, { slot: "asc" }],

        select: {
          id: true,
          date: true,
          slot: true,
          value: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
    ],

    {
      isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
    },
  );

  const statistics = formatStatistics(aggregate);

  const hasData = statistics.count > 0;

  const chartData = readings.map((reading) => ({
    date: toDateString(reading.date),

    slot: reading.slot,

    slotLabel: SLOT_LABELS[reading.slot],

    value: reading.value,
  }));

  return {
    type,

    selectedDate,

    period: formatReportRange(startDate, endDate),

    statistics,

    hasData,

    message: hasData ? "Report generated successfully." : REPORT_MESSAGES[type],

    readings: type === REPORT_TYPES.DAILY ? readings.map(serializeReading) : [],

    chartData,
  };
};

// Public report service with caching
export const getReport = async (userId, type, selectedDate) => {
  return reportCache.getOrLoad(
    userId,

    type,

    selectedDate,

    () => calculateReport(userId, type, selectedDate),
  );
};
