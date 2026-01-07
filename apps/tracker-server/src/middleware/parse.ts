import type { Request, Response, NextFunction } from "express";
import { validationError } from "../errors/app-error";

export function parseTextToJson(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (typeof req.body !== "string") {
    return next();
  }

  try {
    req.body = JSON.parse(req.body);

    return next();
  } catch (error) {
    return next(validationError("Invalid request format"));
  }
}
