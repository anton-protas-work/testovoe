export type ErrorCode = "VALIDATION_ERROR" | "INTERNAL_ERROR";

export type ErrorResponse = {
  code: string;
  message: string;
  details?: unknown;
};

export class AppError extends Error {
  constructor(
    message: string,
    readonly code: ErrorCode,
    readonly statusCode: number,
    readonly details?: unknown
  ) {
    super(message);
    this.name = "AppError";
    Error.captureStackTrace(this, this.constructor);
  }
}

export const validationError = (message: string, details?: unknown): AppError =>
  new AppError(message, "VALIDATION_ERROR", 422, details);

export const internalError = (message: string): AppError =>
  new AppError(message, "INTERNAL_ERROR", 500);
