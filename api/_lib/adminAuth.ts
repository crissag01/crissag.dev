import { createHash, timingSafeEqual } from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { canAttemptAdmin, recordFailedAdminAttempt } from './requestLimiter.js'

const digest = (value: string) => createHash('sha256').update(value).digest()

export async function requireAdmin(req: VercelRequest, res: VercelResponse): Promise<boolean> {
  const token = req.headers.authorization?.replace('Bearer ', '') ?? ''
  const expected = process.env.ADMIN_TOKEN

  try {
    // Checked before the token, so a correct guess past the limit is rejected too.
    if (!(await canAttemptAdmin(req))) {
      res.status(429).json({ success: false, error: 'Demasiados intentos. Intenta más tarde.' })
      return false
    }
    if (expected && timingSafeEqual(digest(token), digest(expected))) return true

    await recordFailedAdminAttempt(req)
    res.status(401).json({ success: false, error: 'No autorizado' })
  } catch (error) {
    console.error('Admin auth error:', error)
    res.status(503).json({ success: false, error: 'Servicio no disponible. Intenta más tarde.' })
  }
  return false
}
