import type { NextFunction, Request, Response } from "express";
import { z, type ZodType } from "zod";
import { AppError } from "./errorHandler.js";

export interface ValidationSchemas<
  TBody = unknown,
  TQuery = unknown,
  TParams = unknown
> {
  body?: ZodType<TBody>;
  query?: ZodType<TQuery>;
  params?: ZodType<TParams>;
}

export interface ValidatedData<
  TBody = unknown,
  TQuery = unknown,
  TParams = unknown
> {
  body: TBody;
  query: TQuery;
  params: TParams;
}

export function validateRequest<
  TBody = unknown,
  TQuery = unknown,
  TParams = unknown
>(schemas: ValidationSchemas<TBody, TQuery, TParams>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const validated: Partial<ValidatedData<TBody, TQuery, TParams>> = {};

    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "Parameter URL tidak valid.",
          z.flattenError(parsed.error)
        );
      }
      validated.params = parsed.data;
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "Parameter query tidak valid.",
          z.flattenError(parsed.error)
        );
      }
      validated.query = parsed.data;
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "Data yang dikirim tidak valid.",
          z.flattenError(parsed.error)
        );
      }
      validated.body = parsed.data;
    }

    res.locals.validated = validated;
    next();
  };
}
