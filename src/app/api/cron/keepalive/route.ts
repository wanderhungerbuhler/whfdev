import { sql } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { db } from '@/lib/db/client'
import { pingStorage } from '@/lib/supabase/storage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/cron/keepalive
 *
 * Called once a day by Vercel Cron (see vercel.json). The Supabase free plan
 * pauses a project after a week without activity, which takes the whole
 * /admin, /p and /cliente down; one query and one Storage call a day keep it
 * awake. When CRON_SECRET is set, Vercel sends it as a Bearer token and any
 * other caller gets 401. A failure answers 500 so it shows in the cron logs.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const result = { db: false, storage: false }
  try {
    await db.execute(sql`select 1`)
    result.db = true
  } catch (err) {
    console.error('[keepalive] database', (err as Error).message)
  }
  try {
    await pingStorage()
    result.storage = true
  } catch (err) {
    console.error('[keepalive] storage', (err as Error).message)
  }

  const ok = result.db && result.storage
  return NextResponse.json({ ok, ...result }, { status: ok ? 200 : 500 })
}
