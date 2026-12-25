// Runs the API handlers against a fake Supabase. Usage: npm test
import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { createServer } from 'vite'

Object.assign(process.env, { SUPABASE_URL: 'http://db.test', SUPABASE_SERVICE_ROLE_KEY: 'k', ADMIN_TOKEN: 'good' })

let failures, dbDown, inserted
const row = { id: '1', name: 'Ana', email: 'ana@example.com', project_id: '3', comment: 'Muy buen trabajo', rating: 5, created_at: '2026-01-01', approved: true }

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input)
  if (url.hostname === 'challenges.cloudflare.com') return Response.json({ success: true })
  assert.equal(url.hostname, 'db.test')
  if (dbDown) return Response.json({ message: 'down' }, { status: 500 })
  if (url.pathname.endsWith('/rate_limit_events')) {
    if (init.method === 'POST') failures++
    return new Response(null, { status: 200, headers: { 'content-range': `*/${failures}` } })
  }
  if (init.method === 'POST') inserted++
  const columns = url.searchParams.get('select')
  return Response.json([columns === '*' ? row : Object.fromEntries(columns.split(',').map((c) => [c, row[c]]))])
}

const vite = await createServer({ configFile: false, appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false, watch: null } })
after(() => vite.close())
const comments = (await vite.ssrLoadModule('/api/comments/index.ts')).default
const pending = (await vite.ssrLoadModule('/api/comments/pending.ts')).default

async function call(handler, req) {
  const res = { code: 200, status(c) { this.code = c; return this }, json(b) { this.body = b; return this } }
  await handler({ headers: {}, query: {}, ...req }, res)
  return res
}
const admin = (token) => call(pending, { method: 'GET', headers: { authorization: `Bearer ${token}` } })

beforeEach(() => { failures = 0; dbDown = false; inserted = 0 })

test('public comments never include the email', async () => {
  const { body } = await call(comments, { method: 'GET' })
  assert.equal(body.comments[0].projectId, '3')
  assert.ok(!JSON.stringify(body).includes('ana@example.com'))
})

test('admin still sees the email, and success is not counted', async () => {
  const { code, body } = await admin('good')
  assert.equal(code, 200)
  assert.equal(body.comments[0].email, 'ana@example.com')
  assert.equal(failures, 0)
})

test('after 5 failures even the right token is rejected', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await admin('bad')).code, 401)
  assert.equal((await admin('good')).code, 429)
})

test('admin is closed when the database is down', async () => {
  dbDown = true
  assert.equal((await admin('good')).code, 503)
})

test('an invalid projectId is rejected before saving', async () => {
  const body = { name: 'Ana', email: 'ana@example.com', projectId: 'x; hola', comment: 'Muy buen trabajo', rating: 5, turnstileToken: 't' }
  assert.equal((await call(comments, { method: 'POST', body })).code, 400)
  assert.equal(inserted, 0)
})
