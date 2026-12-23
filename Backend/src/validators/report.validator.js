import { z } from "zod";

import {
  getTodayDateString,
  isValidDateString,
  isFutureDate,
} from "../utils/date.js";

export const reportQuerySchema = z.object({
  date: z
    .string({
      error: "Please select a valid date.",
    })

    .refine(
      isValidDateString,
      "Please enter a valid date in YYYY-MM-DD format.",
    )

    .refine(
      (date) => !isValidDateString(date) || !isFutureDate(date),

      "Date cannot be in the future.",
    )

    .default(() => getTodayDateString()),
});
