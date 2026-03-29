import type { NextFunction, Request, Response } from 'express'

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  const message = err instanceof Error ? err.message : 'Internal error'
  const status = 500
  res.status(status).json({
    error: {
      code: 'INTERNAL_ERROR',
      message,
    },
  })
}
