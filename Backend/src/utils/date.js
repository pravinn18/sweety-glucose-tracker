import { env } from "../config/env.js";

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: env.APP_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const getTodayDateString = () => {
  const parts = dateFormatter.formatToParts(new Date());

  const year = parts.find((part) => part.type === "year").value;

  const month = parts.find((part) => part.type === "month").value;

  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
};

export const isValidDateString = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  return date.toISOString().slice(0, 10) === value;
};

export const toDatabaseDate = (value) => {
  return new Date(`${value}T00:00:00.000Z`);
};

export const toDateString = (date) => {
  return date.toISOString().slice(0, 10);
};

export const isFutureDate = (value) => {
  return value > getTodayDateString();
};
