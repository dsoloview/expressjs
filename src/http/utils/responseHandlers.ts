import type { Response } from 'express';
import type { ApiResponse } from '../types/apiResponse.js';
import { ERROR_CODES, type ErrorCode } from '../types/errorCodes.js';

export const sendSuccess = <T>(res: Response, data: T, statusCode = 200, meta?: any) => {
  const response: ApiResponse<T> = {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  };

  return res.status(statusCode).json(response);
};

export const sendError = (
  res: Response,
  message: string,
  code: ErrorCode = ERROR_CODES.INTERNAL_ERROR,
  statusCode = 500,
  details?: any,
) => {
  const response: ApiResponse = {
    success: false,
    error: {
      code,
      message,
      details,
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  };
  return res.status(statusCode).json(response);
};
