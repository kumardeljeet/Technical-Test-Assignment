import type { Request, Response, NextFunction } from 'express';

export function notFoundHandler(_req: Request, res: Response, _next: NextFunction): void {
  res.status(404).json({ error: 'Route not found', code: 'ROUTE_NOT_FOUND' });
}
