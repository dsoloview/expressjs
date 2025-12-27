import type { NextFunction, Request, Response } from 'express';
import { sendError } from '../utils/responseHandlers.js';
import { ZodError } from 'zod';

export const validationErrorHandler = (err: any, _: Request, res: Response, next: NextFunction) => {
  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => {
      return {
        field: issue.path.join('.'),
        message: issue.message,
      };
    });
    sendError(res, 'Validation error', 'VALIDATION_ERROR', 400, errors);
    return;
  }
  next(err);
};
