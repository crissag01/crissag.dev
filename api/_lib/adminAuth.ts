import { createHash, timingSafeEqual } from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { allowFailedAdminAttempt } from './requestLimiter.js'

const digest = (value: string) => createHash('sha256').update(value).digest()

export async function requireAdmin(req: VercelRequest, res: VercelResponse): Promise<boolean> {
  const token = req.headers.authorization?.replace('Bearer ', '') ?? ''
  const expected = process.env.ADMIN_TOKEN
  if (expected && timingSafeEqual(digest(token), digest(expected))) return true

  if (await allowFailedAdminAttempt(req)) {
    res.status(401).json({ success: false, error: 'No autorizado' })
  } else {
    res.status(429).json({ success: false, error: 'Demasiados intentos. Intenta más tarde.' })
  }
  return false
}
