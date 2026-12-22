import type { Session } from './types'
import { syncSession } from './supabase'

const SESSIONS_KEY = 'rememberme.sessions.v1'
const CODE_KEY = 'rememberme.code'
const ACTIVE_KEY = 'rememberme.active'

function read<T>(key: string, fallback: T, store: Storage = localStorage): T {
  try {
    const raw = store.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function loadSessions(): Session[] {
  return read<Session[]>(SESSIONS_KEY, [])
}

export function saveSession(session: Session): void {
  const all = loadSessions().filter((s) => s.id !== session.id)
  all.push(session)
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(all))
}

/** Save locally and mirror to Supabase when configured. */
export async function finalizeSession(session: Session): Promise<{ synced: boolean; error?: string }> {
  saveSession(session)
  const r = await syncSession(session)
  return { synced: r.ok, error: r.error }
}

export function sessionsForCode(code: string): Session[] {
  return loadSessions()
    .filter((s) => s.participantCode === code && s.completedAt)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
}

export function getSession(id: string): Session | undefined {
  return loadSessions().find((s) => s.id === id)
}

export function getSavedCode(): string | null {
  return localStorage.getItem(CODE_KEY)
}
export function setSavedCode(code: string): void {
  localStorage.setItem(CODE_KEY, code)
}
export function clearSavedCode(): void {
  localStorage.removeItem(CODE_KEY)
}

/** The in-progress session lives in sessionStorage so a reload mid-test does not lose it. */
export function getActiveSession(): Session | null {
  return read<Session | null>(ACTIVE_KEY, null, sessionStorage)
}
export function setActiveSession(s: Session | null): void {
  if (s) sessionStorage.setItem(ACTIVE_KEY, JSON.stringify(s))
  else sessionStorage.removeItem(ACTIVE_KEY)
}

export function clearAllLocalData(): void {
  localStorage.removeItem(SESSIONS_KEY)
  sessionStorage.removeItem(ACTIVE_KEY)
}
