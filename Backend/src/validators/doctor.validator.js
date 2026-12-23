import { z } from "zod";

export const assignDoctorSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(
      z.email({
        error: "Please enter a valid doctor email.",
      }),
    ),
});

export const doctorParamsSchema = z.object({
  doctorId: z.uuid({
    error: "Invalid doctor ID.",
  }),
});

export const patientReportParamsSchema = z.object({
  patientId: z.uuid({
    error: "Invalid patient ID.",
  }),

  type: z.enum(["daily", "mtd", "monthly"]),
});
