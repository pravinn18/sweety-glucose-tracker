import api from "../api/axios";

export const doctorService = {
  getDoctorsPath() {
    return "/patient/doctors";
  },

  async grantAccess(email) {
    const { data } = await api.post("/patient/doctors", {
      email,
    });

    return data;
  },

  async revokeAccess(doctorId) {
    const { data } = await api.delete(`/patient/doctors/${doctorId}`);

    return data;
  },

  getPatientsPath() {
    return "/doctor/patients";
  },

  getReportPath(patientId, type, date) {
    const params = new URLSearchParams({ date });

    return `/doctor/patients/${patientId}/reports/${type}?${params}`;
  },
};
