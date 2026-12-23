import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireAdmin } from '../_lib/adminAuth.js'
import { getPendingComments } from '../_lib/comments.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Método no permitido' })
  }

  if (!(await requireAdmin(req, res))) return

  try {
    const pending = await getPendingComments()
    res.json({ success: true, comments: pending })
  } catch (error) {
    console.error('Admin comments error:', error)
    res.status(500).json({ success: false, error: 'Error al procesar la solicitud' })
  }
}
