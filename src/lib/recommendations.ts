import type { Report } from './scoring'
import type { Session } from './types'

export interface Recommendation {
  title: string
  body: string
  basis: string
}

/**
 * Rule-based, plain-language suggestions tied to the participant's own answers and
 * results. Deliberately modest: study habits only, never medical or diagnostic.
 */
export function buildRecommendations(session: Session, report: Report): Recommendation[] {
  const recs: Recommendation[] = []
  const post = session.post
  const pre = session.pre
  const d = post?.distractions ?? []

  if (report.doorwayCost !== null && report.doorwayCost > 0.1) {
    recs.push({
      title: 'Say your goal before you switch',
      body: 'Your object memory dropped after walking through a doorway. Before you change rooms, tabs, or tasks, say what you are about to do out loud or in your head. That one-second rehearsal is what the third condition tested.',
      basis: 'Doorway accuracy was lower than same-room accuracy.',
    })
  }
  if (report.rehearsalBenefit !== null && report.rehearsalBenefit > 0.05) {
    recs.push({
      title: 'Rehearsal worked for you',
      body: 'When you typed an object name before the doorway, you remembered more. Try writing a one-line "next step" note before every study break or task switch.',
      basis: 'Doorway + rehearsal accuracy beat plain doorway accuracy.',
    })
  }
  if (report.focusLosses >= 2 || report.awayMs >= 20000) {
    recs.push({
      title: 'Every tab switch is a doorway',
      body: `You left this page ${report.focusLosses} time${report.focusLosses === 1 ? '' : 's'} during the test. Switching tabs or apps is an event boundary too, so each one can flush what you were holding in mind. When studying, keep one window open and park other tabs until a break.`,
      basis: 'Page-visibility log during the test.',
    })
  }
  const fa = report.conditions.map((c) => c.falseAlarmRate ?? 0)
  if (Math.max(...fa) >= 0.5) {
    recs.push({
      title: 'Check for "close enough" memories',
      body: 'You said yes to several look-alike objects that were never shown. When reviewing notes, quiz yourself on specific details rather than general impressions.',
      basis: 'High false-alarm rate on lure objects.',
    })
  }
  const a0 = report.attentionStart
  const a1 = report.attentionEnd
  if (a0 && a1 && a0.rtSdMs !== null && a1.rtSdMs !== null && a1.rtSdMs > a0.rtSdMs * 1.25) {
    recs.push({
      title: 'Plan a break around the 15-minute mark',
      body: 'Your reaction times became much less consistent by the end of the session, a common sign of fatigue. Try shorter focused blocks with a 3 to 5 minute break between them.',
      basis: 'Reaction-time variability rose from the first to the last attention block.',
    })
  }
  if (d.includes('phone') || pre?.deviceNearby) {
    recs.push({
      title: 'Put the phone in another room',
      body: 'A device within reach pulls attention even when it is silent. Leave it out of sight during focused work and check it only during planned breaks.',
      basis: pre?.deviceNearby ? 'You reported a device within reach.' : 'You listed your phone as a distraction.',
    })
  }
  if (d.includes('noise')) {
    recs.push({
      title: 'Control your sound',
      body: 'Noise was a distraction for you. Try a quiet room, earplugs, or steady background sound without lyrics.',
      basis: 'You listed noise as a distraction.',
    })
  }
  if (d.includes('mind_wandering')) {
    recs.push({
      title: 'Park stray thoughts',
      body: 'Keep a scrap of paper beside you. When an unrelated thought shows up, write it down and return to the task. Dealing with it later removes the pull to keep thinking about it.',
      basis: 'You listed mind-wandering as a distraction.',
    })
  }
  if (d.includes('tired') || (pre && (pre.sleepHours < 7 || pre.fatigue >= 4))) {
    recs.push({
      title: 'Protect your sleep',
      body: 'Working memory is one of the first things to suffer with short sleep. Aim for a consistent bedtime and avoid starting hard work when you already feel drained.',
      basis: pre && pre.sleepHours < 7 ? `You reported ${pre.sleepHours} hours of sleep.` : 'You reported feeling tired.',
    })
  }
  if (post?.multitasking) {
    recs.push({
      title: 'One task at a time',
      body: 'You were multitasking during the test. Every switch costs a few seconds of recovery. Batch similar tasks together and close everything else.',
      basis: 'You reported multitasking.',
    })
  }
  if (d.includes('too_easy')) {
    recs.push({
      title: 'Raise the challenge',
      body: 'Tasks that feel too easy let attention drift. Add a time goal or a self-test to easy work to keep your mind engaged.',
      basis: 'You said the test felt too easy.',
    })
  }
  if (d.includes('too_hard')) {
    recs.push({
      title: 'Chunk hard material',
      body: 'When something feels too hard, break it into pieces you can hold at once. Three or four items is the comfortable limit for most people.',
      basis: 'You said the test felt too hard.',
    })
  }
  if (recs.length < 3) {
    recs.push({
      title: 'Try a two-minute reset between subjects',
      body: 'Stand up, look away from the screen, and take a few slow breaths before switching subjects. It gives your working memory a clean start.',
      basis: 'General study strategy.',
    })
  }
  return recs.slice(0, 5)
}
