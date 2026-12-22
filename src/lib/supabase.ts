import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Session, TrialRecord } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

let client: SupabaseClient | null = null
if (url && key) client = createClient(url, key)

export const supabaseEnabled = client !== null

/** Mirror a completed session to Supabase. Safe no-op when not configured. */
export async function syncSession(session: Session): Promise<{ ok: boolean; error?: string }> {
  if (!client) return { ok: true }
  const { error: sErr } = await client.from('sessions').upsert({
    id: session.id,
    participant_code: session.participantCode,
    grade_band: session.gradeBand,
    started_at: session.startedAt,
    completed_at: session.completedAt,
    timed_out: session.timedOut,
    pre: session.pre,
    post: session.post,
    app_version: session.appVersion,
  })
  if (sErr) return { ok: false, error: sErr.message }

  const rows = session.trials.map((t: TrialRecord) => ({
    session_id: session.id,
    participant_code: session.participantCode,
    task: t.task,
    trial_index: t.trialIndex,
    condition: t.condition,
    stimulus: t.stimulus,
    item_type: t.itemType,
    response: t.response,
    correct: t.correct,
    rt_ms: t.rtMs,
    timestamp: t.timestamp,
    extra: t.extra ?? null,
  }))
  const { error: tErr } = await client
    .from('trials')
    .upsert(rows, { onConflict: 'session_id,task,trial_index,item_type' })
  if (tErr) return { ok: false, error: tErr.message }
  return { ok: true }
}

/** Researcher export via a password-checked database function. */
export async function fetchAllSessions(password: string): Promise<Session[]> {
  if (!client) return []
  const { data, error } = await client.rpc('export_sessions', { pw: password })
  if (error) throw new Error(error.message)
  return (data as Session[]) ?? []
}

/** Sessions for one participant code (dashboard fallback when local storage is empty). */
export async function fetchSessionsForCode(code: string): Promise<Session[]> {
  if (!client) return []
  const { data, error } = await client.rpc('sessions_for_code', { code })
  if (error) throw new Error(error.message)
  return (data as Session[]) ?? []
}
