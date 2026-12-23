import { getReport } from "../services/report.service.js";

import { REPORT_TYPES } from "../utils/report.js";

const sendReport = async (req, res, type) => {
  const report = await getReport(req.user.id, type, req.validated.query.date);

  return res.status(200).json({
    success: true,

    message: report.message,

    data: report,
  });
};

export const getDailyReport = async (req, res) => {
  return sendReport(req, res, REPORT_TYPES.DAILY);
};

export const getMTDReport = async (req, res) => {
  return sendReport(req, res, REPORT_TYPES.MTD);
};

export const getMonthlyReport = async (req, res) => {
  return sendReport(req, res, REPORT_TYPES.MONTHLY);
};
