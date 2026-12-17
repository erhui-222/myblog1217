import type { NextFunction, Request, RequestHandler, Response } from 'express'

export class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'AppError'
  }
}

export function ok(res: Response, data: unknown, message = 'ok'): void {
  res.json({ code: 0, message, data })
}

export function fail(res: Response, status: number, message: string): void {
  res.status(status).json({ code: status, message, data: null })
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}
