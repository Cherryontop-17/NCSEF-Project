import type { DoorwayCondition, Session, TrialRecord } from './types'

export const CONDITIONS: DoorwayCondition[] = ['same_room', 'doorway', 'doorway_rehearsal']
export const CONDITION_LABEL: Record<DoorwayCondition, string> = {
  same_room: 'Same room',
  doorway: 'Doorway',
  doorway_rehearsal: 'Doorway + rehearsal',
}

export interface ConditionStats {
  condition: DoorwayCondition
  trials: number
  /** Accuracy on the object probe (targets + lures). */
  accuracy: number | null
  /** Hit rate on targets. */
  hitRate: number | null
  /** False alarm rate on lures (said "yes" to an object that was not shown). */
  falseAlarmRate: number | null
  /** Mean probe response time in ms. */
  meanRtMs: number | null
  /** Accuracy recalling the 4-digit number. */
  numberAccuracy: number | null
}

export interface AttentionStats {
  trials: number
  /** Proportion of go trials with a correct press. */
  goAccuracy: number | null
  /** Proportion of no-go trials where the user wrongly pressed. */
  commissionErrorRate: number | null
  /** Proportion of go trials with no press. */
  omissionRate: number | null
  meanRtMs: number | null
  /** Standard deviation of go RTs (higher = less consistent attention). */
  rtSdMs: number | null
}

export interface Report {
  digitSpanMax: number | null
  conditions: ConditionStats[]
  attentionStart: AttentionStats | null
  attentionEnd: AttentionStats | null
  /** Difference in object accuracy: same_room minus doorway. Positive = doorway cost. */
  doorwayCost: number | null
  /** Difference: doorway_rehearsal minus doorway. Positive = rehearsal helped. */
  rehearsalBenefit: number | null
  totalTrials: number
  durationMin: number | null
  /** Times the participant left the page (tab switch, app switch, window blur) during the test. */
  focusLosses: number
  /** Total time away from the page during the test, in ms. */
  awayMs: number
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
const sd = (xs: number[]) => {
  if (xs.length < 2) return null
  const m = mean(xs) as number
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1))
}
const rate = (hits: number, n: number) => (n ? hits / n : null)

export function conditionStats(trials: TrialRecord[], condition: DoorwayCondition): ConditionStats {
  const probes = trials.filter(
    (t) => t.task === 'doorway' && t.condition === condition && (t.itemType === 'target' || t.itemType === 'lure'),
  )
  const targets = probes.filter((t) => t.itemType === 'target')
  const lures = probes.filter((t) => t.itemType === 'lure')
  const numbers = trials.filter((t) => t.task === 'doorway' && t.condition === condition && t.itemType === 'number')
  return {
    condition,
    trials: probes.length,
    accuracy: rate(probes.filter((t) => t.correct).length, probes.length),
    hitRate: rate(targets.filter((t) => t.response === 'yes').length, targets.length),
    falseAlarmRate: rate(lures.filter((t) => t.response === 'yes').length, lures.length),
    meanRtMs: mean(probes.map((t) => t.rtMs).filter((x): x is number => x !== null)),
    numberAccuracy: rate(numbers.filter((t) => t.correct).length, numbers.length),
  }
}

export function attentionStats(trials: TrialRecord[], task: 'attention_start' | 'attention_end'): AttentionStats | null {
  const ts = trials.filter((t) => t.task === task)
  if (!ts.length) return null
  const go = ts.filter((t) => t.itemType === 'go')
  const nogo = ts.filter((t) => t.itemType === 'nogo')
  const goRts = go.filter((t) => t.response === 'press' && t.rtMs !== null).map((t) => t.rtMs as number)
  return {
    trials: ts.length,
    goAccuracy: rate(go.filter((t) => t.response === 'press').length, go.length),
    commissionErrorRate: rate(nogo.filter((t) => t.response === 'press').length, nogo.length),
    omissionRate: rate(go.filter((t) => t.response !== 'press').length, go.length),
    meanRtMs: mean(goRts),
    rtSdMs: sd(goRts),
  }
}

export function buildReport(session: Session): Report {
  const trials = session.trials
  const spans = trials.filter((t) => t.task === 'digit_span' && t.correct).map((t) => t.stimulus.length)
  const conditions = CONDITIONS.map((c) => conditionStats(trials, c))
  const by = (c: DoorwayCondition) => conditions.find((x) => x.condition === c)!.accuracy
  const same = by('same_room')
  const door = by('doorway')
  const reh = by('doorway_rehearsal')
  const durationMin =
    session.completedAt && session.startedAt
      ? (new Date(session.completedAt).getTime() - new Date(session.startedAt).getTime()) / 60000
      : null
  const focus = trials.filter((t) => t.itemType === 'focus_loss')
  return {
    focusLosses: focus.length,
    awayMs: focus.reduce((a, t) => a + (t.rtMs ?? 0), 0),
    digitSpanMax: spans.length ? Math.max(...spans) : null,
    conditions,
    attentionStart: attentionStats(trials, 'attention_start'),
    attentionEnd: attentionStats(trials, 'attention_end'),
    doorwayCost: same !== null && door !== null ? same - door : null,
    rehearsalBenefit: reh !== null && door !== null ? reh - door : null,
    totalTrials: trials.length - focus.length,
    durationMin,
  }
}

export const pct = (x: number | null, digits = 0) => (x === null ? '—' : `${(x * 100).toFixed(digits)}%`)
export const ms = (x: number | null) => (x === null ? '—' : `${Math.round(x)} ms`)
/** Signed percentage-point string: +12 pts, −8 pts, or 0 pts. Positive = good for the participant. */
export const signedPts = (x: number) => {
  const n = Math.round(x * 100)
  return n === 0 ? '0 pts' : `${n > 0 ? '+' : '−'}${Math.abs(n)} pts`
}
