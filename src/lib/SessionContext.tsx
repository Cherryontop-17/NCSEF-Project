import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { GradeBand, PostSurvey, PreSurvey, Session, TrialRecord } from './types'
import { APP_VERSION } from './types'
import { newId } from './codes'
import { getActiveSession, getSavedCode, setActiveSession, setSavedCode, clearSavedCode } from './storage'

interface Ctx {
  code: string | null
  setCode: (code: string | null) => void
  consented: boolean
  setConsented: (v: boolean) => void
  session: Session | null
  startSession: (gradeBand: GradeBand) => Session
  setPre: (pre: PreSurvey) => void
  setPost: (post: PostSurvey) => void
  addTrials: (trials: TrialRecord[]) => void
  markTestDone: (timedOut: boolean) => void
  markStarted: () => void
  resetSession: () => void
}

const SessionCtx = createContext<Ctx | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [code, setCodeState] = useState<string | null>(() => getSavedCode())
  const [consented, setConsented] = useState<boolean>(() => sessionStorage.getItem('rememberme.consent') === '1')
  const [session, setSessionState] = useState<Session | null>(() => getActiveSession())

  const setSession = useCallback((s: Session | null) => {
    setSessionState(s)
    setActiveSession(s)
  }, [])

  const setCode = useCallback((c: string | null) => {
    setCodeState(c)
    if (c) setSavedCode(c)
    else clearSavedCode()
  }, [])

  const setConsentedPersist = useCallback((v: boolean) => {
    setConsented(v)
    sessionStorage.setItem('rememberme.consent', v ? '1' : '0')
  }, [])

  const startSession = useCallback(
    (gradeBand: GradeBand) => {
      const s: Session = {
        id: newId(),
        participantCode: code ?? 'UNKNOWN',
        gradeBand,
        startedAt: new Date().toISOString(),
        completedAt: null,
        timedOut: false,
        pre: null,
        post: null,
        trials: [],
        appVersion: APP_VERSION,
      }
      setSession(s)
      return s
    },
    [code, setSession],
  )

  const update = useCallback(
    (fn: (s: Session) => Session) => {
      setSessionState((prev) => {
        if (!prev) return prev
        const next = fn(prev)
        setActiveSession(next)
        return next
      })
    },
    [],
  )

  const value = useMemo<Ctx>(
    () => ({
      code,
      setCode,
      consented,
      setConsented: setConsentedPersist,
      session,
      startSession,
      setPre: (pre) => update((s) => ({ ...s, pre })),
      setPost: (post) => update((s) => ({ ...s, post })),
      addTrials: (trials) => update((s) => ({ ...s, trials: [...s.trials, ...trials] })),
      /** Test clock starts when the first task begins, not at grade selection. */
      markStarted: () => update((s) => ({ ...s, startedAt: new Date().toISOString() })),
      markTestDone: (timedOut) => update((s) => ({ ...s, timedOut, completedAt: new Date().toISOString() })),
      resetSession: () => setSession(null),
    }),
    [code, setCode, consented, setConsentedPersist, session, startSession, update, setSession],
  )

  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>
}

export function useSession(): Ctx {
  const ctx = useContext(SessionCtx)
  if (!ctx) throw new Error('useSession must be used inside SessionProvider')
  return ctx
}
