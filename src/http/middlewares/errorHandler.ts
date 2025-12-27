import type { NextFunction, Request, Response } from 'express';
import { sendError } from '../utils/responseHandlers.js';
import { ERROR_CODES } from '../types/errorCodes.js';
import { env } from '../../configs/env.js';

export const globalErrorHandler = (err: any, req: Request, res: Response, _next: NextFunction) => {
  if (env.get('NODE_ENV') !== 'test') {
    console.error(`[Error] ${err.message}`, {
      stack: err.stack,
      url: req.url,
      method: req.method,
      body: req.body,
    });
  }

  const statusCode = err.status || 500;
  const message = err.message || 'Something went wrong';
  const code = err.code || ERROR_CODES.UNKNOWN_ERROR;

  sendError(
    res,
    message,
    code,
    statusCode,
    env.get('NODE_ENV') === 'development' ? err.stack : undefined,
  );
};
