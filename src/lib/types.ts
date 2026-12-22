export type GradeBand = '7-8' | '9-10' | '11-12'

export type TaskName = 'digit_span' | 'attention_start' | 'doorway' | 'attention_end'

export type DoorwayCondition = 'same_room' | 'doorway' | 'doorway_rehearsal'

/** One logged response. Every row in the CSV export is one of these. */
export interface TrialRecord {
  task: TaskName
  trialIndex: number
  /** Doorway condition, or null for other tasks. */
  condition: DoorwayCondition | null
  /** What was shown: digits, object name, go/no-go symbol, etc. */
  stimulus: string
  /** target | lure | go | nogo | digits | number | rehearsal | focus_loss (participant left the page) */
  itemType: 'target' | 'lure' | 'go' | 'nogo' | 'digits' | 'number' | 'rehearsal' | 'focus_loss'
  response: string
  correct: boolean | null
  rtMs: number | null
  timestamp: string
  /** Free-form extras (room names, objects shown, sequence length, etc.). */
  extra?: Record<string, string | number | boolean | null>
}

export interface PreSurvey {
  sleepHours: number
  fatigue: number // 1-5
  focus: number // 1-5
  deviceNearby: boolean
}

export interface PostSurvey {
  distractions: string[] // phone, noise, mind_wandering, tired, too_hard, too_easy, other
  distractionOther: string
  multitasking: boolean
  difficulty: number // 1-5
}

export interface Session {
  id: string
  participantCode: string
  gradeBand: GradeBand
  startedAt: string
  completedAt: string | null
  /** True if the 20-minute cap ended the test early. */
  timedOut: boolean
  pre: PreSurvey | null
  post: PostSurvey | null
  trials: TrialRecord[]
  appVersion: string
}

export const APP_VERSION = '0.1.0'
export const TEST_CAP_MS = 20 * 60 * 1000
