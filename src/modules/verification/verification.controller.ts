import type { Request, Response } from 'express'

export function moduleHealth(_req: Request, res: Response) {
  res.json({ module: 'verification', status: 'stub' })
}
