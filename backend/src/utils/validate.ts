import type { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from './errors.js';

export function validateBody<T>(schema: Joi.ObjectSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));
      next(new ValidationError('Validation failed', details));
      return;
    }

    req.body = value;
    next();
  };
}

export function validateQuery<T>(schema: Joi.ObjectSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));
      next(new ValidationError('Validation failed', details));
      return;
    }

    // Express 5 exposes req.query as a getter-only property, so it cannot be
    // reassigned directly. Redefine it with the validated/stripped value.
    Object.defineProperty(req, 'query', {
      value: value as typeof req.query,
      writable: true,
      configurable: true,
      enumerable: true,
    });
    next();
  };
}

export function validateParams<T>(schema: Joi.ObjectSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.params, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));
      next(new ValidationError('Validation failed', details));
      return;
    }

    req.params = value as typeof req.params;
    next();
  };
}
