import {
  listPatientDoctors,
  assignDoctor,
  removeDoctor,
  listDoctorPatients,
  getPatientReport,
} from "../services/doctor.service.js";

export const getAuthorizedDoctors = async (req, res) => {
  const doctors = await listPatientDoctors(req.user.id);

  return res.status(200).json({
    success: true,
    data: doctors,
  });
};

export const grantDoctorAccess = async (req, res) => {
  const doctor = await assignDoctor(req.user.id, req.validated.body.email);

  return res.status(200).json({
    success: true,
    message: "Doctor access granted successfully.",
    data: doctor,
  });
};

export const revokeDoctorAccess = async (req, res) => {
  await removeDoctor(req.user.id, req.params.doctorId);

  return res.status(200).json({
    success: true,
    message: "Doctor access revoked successfully.",
  });
};

export const getAssignedPatients = async (req, res) => {
  const patients = await listDoctorPatients(req.user.id);

  return res.status(200).json({
    success: true,
    data: patients,
  });
};

export const getAssignedPatientReport = async (req, res) => {
  const report = await getPatientReport(
    req.user.id,
    req.params.patientId,
    req.params.type,
    req.validated.query.date,
  );

  return res.status(200).json({
    success: true,
    message: report.message,
    data: report,
  });
};
