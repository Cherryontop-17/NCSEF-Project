# RememberMe

Research instrument for a North Carolina Science & Engineering Fair project (Behavioral & Social Sciences).

**Research question.** Do students forget more after crossing a virtual "doorway" (event boundary) while holding
information in working memory, and does a brief goal-rehearsal step reduce that forgetting?

## What the app does

1. **Home** – hero, how it works, anonymous participant-code entry.
2. **Consent / assent** – plain language, must check "I agree".
3. **Grade band** – 7–8, 9–10, 11–12. Stored as a label only. Every band gets identical tasks.
4. **Pre-survey** – sleep hours, fatigue 1–5, focus 1–5, device within reach.
5. **Test** (hard 20-minute cap, visible timer)
   - Go/No-Go attention block (~2 min)
   - Digit span warm-up
   - **Doorway task** – 1 practice + 12 trials (4 per condition, counterbalanced in blocks of 3).
     Each trial: 3 objects + 4-digit number → 8-second retention interval (matched in all conditions) →
     yes/no object probe (50% targets, 50% look-alike lures) → number recall.
     - Same room: 8 s pause
     - Doorway: 4 s pause + 4 s walk animation into a new room
     - Doorway + rehearsal: 4 s "type one object" window + 4 s walk
   - Go/No-Go attention block again (fatigue comparison)
6. **Post-survey** – distraction sources, multitasking, difficulty.
7. **Report** – accuracy per condition, lure false alarms, response times, number recall, start-vs-end
   attention, 3–5 rule-based recommendations, "not a medical or diagnostic tool" disclaimer.
8. **Dashboard** – past sessions for the code, trend bars, achievement badges.
9. **Researcher** (`/researcher`, password) – trial-level CSV/JSON export, group summary.

## Data

Every response is logged with millisecond response time. No names, emails, schools, or IP addresses.

- **Local-first:** sessions are saved in the browser (`localStorage`) and can be exported from `/researcher`.
- **Cloud (optional):** set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` and completed sessions are
  mirrored to Supabase. Run `supabase/schema.sql` once in the Supabase SQL editor first and change the
  `export_password` row to match `VITE_RESEARCHER_PASSWORD`.

CSV columns: participant_code, session_id, grade_band, session_started_at, session_completed_at, timed_out,
task, trial_index, condition, stimulus, item_type, response, correct, rt_ms, timestamp, extra_json,
pre_* and post_* survey fields, app_version.

## Run locally

```bash
npm install
cp .env.example .env   # optional; leave Supabase blank for local-only
npm run dev
```

## Deploy to Vercel

Push this folder to GitHub, import the repo in Vercel (framework: Vite), and add the environment variables
from `.env.example` in the project settings. `vercel.json` already rewrites all routes to `index.html`.

## Before collecting data

Human-participants research at NCSEF/ISEF-affiliated fairs needs Scientific Review Committee approval,
informed consent, and minor assent **before** any participant, including pilot testers, uses this app.
