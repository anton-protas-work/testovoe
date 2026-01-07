import type { Request, Response, NextFunction } from "express";
import { MongoServerError } from "mongodb";
import {
  AppError,
  internalError,
  validationError,
  type ErrorResponse,
} from "../errors/app-error";

function buildErrorResponse(err: AppError): { error: ErrorResponse } {
  return {
    error: {
      code: err.code,
      message: err.message,
      ...(err.details !== undefined && { details: err.details }),
    },
  };
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(buildErrorResponse(err));
  }

  if (err instanceof SyntaxError) {
    console.error("[errorHandler] JSON parse error:", err);

    return res
      .status(400)
      .json(buildErrorResponse(validationError("Invalid JSON format")));
  }

  if (err instanceof MongoServerError) {
    console.error("[errorHandler] Database error:", err);
    const dbErr = internalError("Database operation failed");

    return res.status(dbErr.statusCode).json(buildErrorResponse(dbErr));
  }

  console.error("[errorHandler] Unexpected error:", err);
  const fallback = internalError("Internal Server Error");

  return res.status(fallback.statusCode).json(buildErrorResponse(fallback));
}
