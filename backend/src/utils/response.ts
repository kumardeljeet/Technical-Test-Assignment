import type { Response } from 'express';
import type { PaginatedResponse } from '../types/index.js';

export function sendSuccess<T>(res: Response, data: T, statusCode = 200): void {
  res.status(statusCode).json(data);
}

export function sendPaginated<T>(
  res: Response,
  result: PaginatedResponse<T>,
  statusCode = 200,
): void {
  res.status(statusCode).json(result);
}

export function sendCreated<T>(res: Response, data: T): void {
  sendSuccess(res, data, 201);
}
