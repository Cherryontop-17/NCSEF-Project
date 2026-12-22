import type { Session } from './types'

const HEADERS = [
  'participant_code',
  'session_id',
  'grade_band',
  'session_started_at',
  'session_completed_at',
  'timed_out',
  'task',
  'trial_index',
  'condition',
  'stimulus',
  'item_type',
  'response',
  'correct',
  'rt_ms',
  'timestamp',
  'extra_json',
  'pre_sleep_hours',
  'pre_fatigue',
  'pre_focus',
  'pre_device_nearby',
  'post_distractions',
  'post_distraction_other',
  'post_multitasking',
  'post_difficulty',
  'app_version',
]

function cell(v: unknown): string {
  if (v === null || v === undefined) return ''
  const s = typeof v === 'object' ? JSON.stringify(v) : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** One row per trial, with session and survey fields repeated on each row for easy analysis. */
export function sessionsToCsv(sessions: Session[]): string {
  const lines = [HEADERS.join(',')]
  for (const s of sessions) {
    for (const t of s.trials) {
      lines.push(
        [
          s.participantCode,
          s.id,
          s.gradeBand,
          s.startedAt,
          s.completedAt,
          s.timedOut,
          t.task,
          t.trialIndex,
          t.condition,
          t.stimulus,
          t.itemType,
          t.response,
          t.correct,
          t.rtMs,
          t.timestamp,
          t.extra ?? null,
          s.pre?.sleepHours,
          s.pre?.fatigue,
          s.pre?.focus,
          s.pre?.deviceNearby,
          s.post?.distractions.join('|'),
          s.post?.distractionOther,
          s.post?.multitasking,
          s.post?.difficulty,
          s.appVersion,
        ]
          .map(cell)
          .join(','),
      )
    }
  }
  return lines.join('\n')
}

export function downloadText(filename: string, text: string, mime = 'text/csv'): void {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
