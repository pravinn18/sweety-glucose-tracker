import { AppError } from "./AppError.js";

import { toDatabaseDate, toDateString } from "./date.js";

export const REPORT_TYPES = {
  DAILY: "daily",
  MTD: "mtd",
  MONTHLY: "monthly",
};

export const getReportDateRange = (type, selectedDate) => {
  const date = toDatabaseDate(selectedDate);

  const startDate = new Date(date);
  const endDate = new Date(date);

  switch (type) {
    case REPORT_TYPES.DAILY:
      break;

    case REPORT_TYPES.MTD:
      startDate.setUTCDate(1);
      break;

    case REPORT_TYPES.MONTHLY:
      // Move to the first day of the selected month.
      startDate.setUTCDate(1);

      // Move to the first day of the previous month.
      startDate.setUTCMonth(startDate.getUTCMonth() - 1);

      // Day zero means the last day
      // of the previous month.
      endDate.setUTCDate(0);

      break;

    default:
      throw new AppError("Invalid report type.", 400);
  }

  return {
    startDate,
    endDate,
  };
};

export const formatReportRange = (startDate, endDate) => {
  return {
    startDate: toDateString(startDate),
    endDate: toDateString(endDate),
  };
};

export const formatStatistics = (result) => {
  const count = result._count._all;

  return {
    min: result._min.value ?? null,

    max: result._max.value ?? null,

    avg:
      result._avg.value === null ? null : Number(result._avg.value.toFixed(1)),

    count,
  };
};
