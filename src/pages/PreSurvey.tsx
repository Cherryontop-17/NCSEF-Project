import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Page, Steps } from '../components/Layout'
import { Likert, YesNo } from '../components/Likert'
import { useSession } from '../lib/SessionContext'

export function PreSurvey() {
  const nav = useNavigate()
  const { session, setPre } = useSession()
  const [sleep, setSleep] = useState<string>('')
  const [fatigue, setFatigue] = useState<number | null>(null)
  const [focus, setFocus] = useState<number | null>(null)
  const [device, setDevice] = useState<boolean | null>(null)
  if (!session) return <Navigate to="/grade" replace />

  const sleepNum = Number(sleep)
  const ready = sleep !== '' && sleepNum >= 0 && sleepNum <= 16 && fatigue && focus && device !== null

  return (
    <Page narrow>
      <Steps current={2} />
      <p className="eyebrow">Check-in · 1 minute</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">How are you right now?</h1>
      <p className="mt-2 text-ink-500">Honest answers make the science better. There are no wrong ones.</p>

      <div className="mt-8 space-y-6">
        <div className="card">
          <label className="label">How many hours did you sleep last night?</label>
          <input
            className="input max-w-[10rem]"
            type="number"
            inputMode="decimal"
            min={0}
            max={16}
            step={0.5}
            value={sleep}
            onChange={(e) => setSleep(e.target.value)}
            placeholder="e.g. 7.5"
          />
        </div>
        <div className="card">
          <label className="label">How mentally tired do you feel?</label>
          <Likert value={fatigue} onChange={setFatigue} low="Fresh" high="Exhausted" />
        </div>
        <div className="card">
          <label className="label">How focused do you feel?</label>
          <Likert value={focus} onChange={setFocus} low="Scattered" high="Locked in" />
        </div>
        <div className="card">
          <label className="label">Is a phone or other device within arm's reach right now?</label>
          <YesNo value={device} onChange={setDevice} />
        </div>
      </div>

      <button
        className="btn-primary mt-8 w-full py-4 text-lg"
        disabled={!ready}
        onClick={() => {
          setPre({ sleepHours: sleepNum, fatigue: fatigue!, focus: focus!, deviceNearby: device! })
          nav('/test')
        }}
      >
        Start the test
      </button>
    </Page>
  )
}
