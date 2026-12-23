import { z } from "zod";

import { isValidDateString, isFutureDate } from "../utils/date.js";

import {
  READING_SLOTS,
  MIN_GLUCOSE_VALUE,
  MAX_GLUCOSE_VALUE,
} from "../utils/reading.js";

const dateSchema = z
  .string({
    error: "Please select a date.",
  })
  .refine(isValidDateString, "Please enter a valid date in YYYY-MM-DD format.")
  .refine(
    (date) => !isValidDateString(date) || !isFutureDate(date),
    "Date cannot be in the future.",
  );

const slotSchema = z.enum(READING_SLOTS, {
  error: "Please select a valid reading slot.",
});

const glucoseValueSchema = z.preprocess(
  (value) => {
    if (
      value === undefined ||
      value === null ||
      (typeof value === "string" && value.trim() === "")
    ) {
      return undefined;
    }

    if (typeof value === "string") {
      return Number(value.trim());
    }

    return value;
  },

  z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Please enter a glucose value."
          : "Please enter a valid glucose value.",
    })
    .min(MIN_GLUCOSE_VALUE, "Value must be between 40 and 600 mg/dl.")
    .max(MAX_GLUCOSE_VALUE, "Value must be between 40 and 600 mg/dl.")
    .int("Glucose value must be a whole number."),
);

export const createReadingSchema = z.object({
  date: dateSchema,
  slot: slotSchema,
  value: glucoseValueSchema,
});

export const updateReadingSchema = z
  .object({
    date: dateSchema.optional(),
    slot: slotSchema.optional(),
    value: glucoseValueSchema.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "Please provide at least one field to update.",
  );

export const readingIdSchema = z.object({
  id: z.uuid({
    error: "Invalid reading ID.",
  }),
});

export const listReadingsSchema = z.object({
  date: dateSchema.optional(),

  page: z.coerce.number().int().min(1).max(100000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),
});
