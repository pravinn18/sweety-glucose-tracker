import * as readingService from "../services/reading.service.js";

export const create = async (req, res) => {
  const reading = await readingService.createReading(req.user.id, req.body);

  return res.status(201).json({
    success: true,
    message: "Reading added successfully.",
    data: reading,
  });
};

export const getAll = async (req, res) => {
  const result = await readingService.getReadings(
    req.user.id,
    req.validated.query,
  );

  return res.status(200).json({
    success: true,

    message:
      result.readings.length > 0
        ? "Readings retrieved successfully."
        : "No readings found.",

    data: result.readings,

    pagination: result.pagination,
  });
};

export const getOne = async (req, res) => {
  const reading = await readingService.getReadingById(
    req.user.id,
    req.validated.params.id,
  );

  return res.status(200).json({
    success: true,
    data: reading,
  });
};

export const update = async (req, res) => {
  const reading = await readingService.updateReading(
    req.user.id,
    req.validated.params.id,
    req.body,
  );

  return res.status(200).json({
    success: true,
    message: "Reading updated successfully.",
    data: reading,
  });
};

export const remove = async (req, res) => {
  await readingService.deleteReading(req.user.id, req.validated.params.id);

  return res.status(200).json({
    success: true,
    message: "Reading deleted successfully.",
  });
};
