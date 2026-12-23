import { AppError } from "../utils/AppError.js";

export const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const message =
        result.error.issues[0]?.message || "Invalid request data.";

      return next(new AppError(message, 400));
    }

    req.validated ??= {};

    req.validated[source] = result.data;

    if (source === "body") {
      req.body = result.data;
    }

    next();
  };
};
