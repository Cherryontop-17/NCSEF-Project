import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Page, Steps } from '../components/Layout'
import { useSession } from '../lib/SessionContext'

export function Consent() {
  const nav = useNavigate()
  const { code, setConsented } = useSession()
  const [agree, setAgree] = useState(false)
  if (!code) return <Navigate to="/" replace />

  return (
    <Page narrow>
      <Steps current={0} />
      <p className="eyebrow">Before you begin</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Consent to participate</h1>
      <div className="card mt-6 space-y-4 text-ink-700">
        <p>
          <strong className="text-ink-900">What this is.</strong> A student research project for the North Carolina
          Science &amp; Engineering Fair. We are studying how walking through a doorway affects what people remember, and
          whether a quick “say your goal” step helps.
        </p>
        <p>
          <strong className="text-ink-900">What you will do.</strong> Play short memory and attention games on this
          screen and answer a few questions about how you feel. It takes about 20 minutes.
        </p>
        <p>
          <strong className="text-ink-900">Voluntary.</strong> You do not have to take part. You can stop at any time by
          closing this page, and nothing bad will happen.
        </p>
        <p>
          <strong className="text-ink-900">Anonymous.</strong> We never ask for your name, email, school, or location. You
          are identified only by a random code. Your results are shown only to you.
        </p>
        <div className="rounded-xl border border-accent-500/40 bg-accent-100 p-4 text-sm text-ink-900">
          <strong>Notice:</strong> Some questions may test whether you remember details accurately. A few items may look
          familiar but were never shown.
        </div>
        <p className="text-sm text-ink-500">
          This is not a medical or diagnostic tool. If you are under 18, a parent or guardian should have given
          permission for you to take part.
        </p>
      </div>

      <label className="card mt-6 flex cursor-pointer items-start gap-4">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 accent-brand-600"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
        />
        <span className="font-semibold text-ink-900">
          I agree. I have read the information above and I want to take part.
        </span>
      </label>

      <div className="mt-6 flex gap-3">
        <button className="btn-secondary" onClick={() => nav('/')}>
          Back
        </button>
        <button
          className="btn-primary"
          disabled={!agree}
          onClick={() => {
            setConsented(true)
            nav('/grade')
          }}
        >
          Continue
        </button>
      </div>
    </Page>
  )
}
