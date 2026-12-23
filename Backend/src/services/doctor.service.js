import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { getReport } from "./report.service.js";

const accountSelect = {
  id: true,
  name: true,
  email: true,
};

// List doctors authorized by a patient
export const listPatientDoctors = async (patientId) => {
  const assignments = await prisma.doctorPatient.findMany({
    where: {
      patientId,

      doctor: {
        is: {
          role: "DOCTOR",
        },
      },
    },

    select: {
      doctor: {
        select: accountSelect,
      },
      createdAt: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  return assignments.map(({ doctor, createdAt }) => ({
    ...doctor,
    assignedAt: createdAt,
  }));
};

// Patient grants access to a doctor
export const assignDoctor = async (patientId, email) => {
  const doctor = await prisma.user.findUnique({
    where: {
      email,
    },

    select: {
      ...accountSelect,
      role: true,
    },
  });

  if (!doctor || doctor.role !== "DOCTOR") {
    throw new AppError("Doctor account not found.", 404);
  }

  // Duplicate assignment requests are safe and idempotent.
  await prisma.doctorPatient.createMany({
    data: [
      {
        patientId,
        doctorId: doctor.id,
      },
    ],

    skipDuplicates: true,
  });

  return {
    id: doctor.id,
    name: doctor.name,
    email: doctor.email,
  };
};

// Patient revokes access
export const removeDoctor = async (patientId, doctorId) => {
  const result = await prisma.doctorPatient.deleteMany({
    where: {
      patientId,
      doctorId,
    },
  });

  if (result.count === 0) {
    throw new AppError("Doctor assignment not found.", 404);
  }
};

// Doctor lists only assigned patients
export const listDoctorPatients = async (doctorId) => {
  const assignments = await prisma.doctorPatient.findMany({
    where: {
      doctorId,

      patient: {
        is: {
          role: "PATIENT",
        },
      },
    },

    select: {
      patient: {
        select: accountSelect,
      },
      createdAt: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  return assignments.map(({ patient, createdAt }) => ({
    ...patient,
    assignedAt: createdAt,
  }));
};

// Verify authorization before accessing any reports.
export const getPatientReport = async (doctorId, patientId, type, date) => {
  const assignment = await prisma.doctorPatient.findFirst({
    where: {
      doctorId,
      patientId,

      doctor: {
        is: {
          role: "DOCTOR",
        },
      },

      patient: {
        is: {
          role: "PATIENT",
        },
      },
    },

    select: {
      id: true,
    },
  });

  if (!assignment) {
    throw new AppError(
      "You do not have access to this patient's reports.",
      403,
    );
  }

  return getReport(patientId, type, date);
};
