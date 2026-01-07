import type { Request, Response, NextFunction } from "express";
import { z, ZodError } from "zod";
import { validationError } from "../errors/app-error";

export function validateBody<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, _: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const formattedErrors = formatZodErrors(result.error);

      console.log("formattedErrors", formattedErrors);

      return next(validationError("Invalid request format", formattedErrors));
    }

    req.body = result.data;
    next();
  };
}

function formatZodErrors(error: ZodError) {
  return error.issues.map((issue) => {
    const index = typeof issue.path[0] === "number" ? issue.path[0] : undefined;
    const fieldPath = issue.path.slice(1).join(".");

    return {
      index,
      field: fieldPath || undefined,
      message: issue.message,
      code: issue.code,
    };
  });
}
