# RememberMe

**Does walking through a doorway make students forget? And can a one-second habit stop it?**

RememberMe is a browser-based research instrument built for the North Carolina Science & Engineering Fair 2027 (Behavioral & Social Sciences). It runs a short, timed memory experiment on the "doorway effect" with students in grades 7 to 12, then hands each participant a personal report. Nothing identifying is ever collected.

Live site: https://rememberme-silk.vercel.app

---

## Contents

- [Background](#background)
- [Research questions](#research-questions)
- [Study design](#study-design)
- [What gets measured](#what-gets-measured)
- [Privacy and ethics](#privacy-and-ethics)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Running it locally](#running-it-locally)
- [Environment variables](#environment-variables)
- [Database (Supabase)](#database-supabase)
- [Deploying](#deploying)
- [Exporting data](#exporting-data)
- [Roadmap](#roadmap)

---

## Background

In 2011, Gabriel Radvansky and colleagues had people carry objects through virtual rooms. When participants crossed a doorway, they became worse at remembering what they were carrying, even though the same amount of time had passed as in no-doorway trials. The leading explanation is the **event horizon model**: the brain treats a doorway as the boundary between two events and files the previous event away, including whatever was being held in working memory.

Almost all of this research used college students. RememberMe asks whether the effect shows up in younger students, and whether a simple goal-rehearsal step can reduce it.

## Research questions

| | Hypothesis |
|---|---|
| **H1** | Crossing a virtual doorway reduces object recall in students in grades 7 to 12, compared with staying in the same room. |
| **H2** | One second of goal rehearsal immediately before the doorway reduces that recall cost. |

Grade band (7-8, 9-10, 11-12) is recorded as a label for subgroup analysis. Every participant does the same tasks.

## Study design

One sitting, under 20 minutes, with a visible countdown. The test is hard-capped at 20 minutes; a timed-out session is still saved and flagged.

| Step | Time | What happens |
|---|---|---|
| Participant code | 10 s | A random code like `KQT-4821` is generated. No sign-up. |
| Consent | 1 min | Plain-language consent and assent screen. |
| Grade band | 10 s | Participant picks 7-8, 9-10, or 11-12. |
| Pre-survey | 1 min | Sleep hours, fatigue, focus, and whether a phone is within reach. |
| Go/No-Go (1) | 2 min | Baseline attention and impulse control. |
| Digit span | 2 min | Forward digit span to estimate working-memory capacity. |
| **Doorway task** | 8 min | The main experiment, described below. |
| Go/No-Go (2) | 2 min | Repeat, so fatigue and attention drift can be separated from the doorway effect. |
| Post-survey | 1 min | Distractions, multitasking, perceived difficulty. |
| Report | — | Personal results plus a few study-habit suggestions. |

### The doorway task

Each trial loads the participant with three objects and a 4-digit number, then shows a room. What happens next depends on the condition:

| Condition | Code | What happens |
|---|---|---|
| No doorway | `same_room` | Participant stays in the same room. Baseline. |
| Doorway | `doorway` | An animated walk through a door into a new room. |
| Doorway + rehearsal | `doorway_rehearsal` | Same walk, but the participant first types one object name as a one-second goal rehearsal. |

Design controls:

- **Matched retention interval.** Every condition waits the same 8 seconds between encoding and the probe, so time alone cannot explain any difference.
- **Counterbalancing.** Conditions are shuffled in blocks of three, so each appears equally often and order effects wash out.
- **Lures.** Half of the probes ask about an object that was shown; half ask about a visually similar look-alike that was never shown. A guess cannot pass as a memory.
- **Dual load.** The 4-digit number is probed too, so we can see whether the doorway hits verbal and visual memory differently.

## What gets measured

Every response is one row (`TrialRecord`) with task, condition, stimulus, item type, response, correctness, reaction time, and a timestamp.

From those rows the app computes, per session:

- Object accuracy, hit rate, false-alarm rate, mean reaction time, and number accuracy for each of the three conditions
- **Doorway cost**: same-room accuracy minus doorway accuracy
- **Rehearsal benefit**: doorway + rehearsal accuracy minus doorway accuracy
- Digit span (longest correct sequence)
- Go/No-Go accuracy, commission errors, omissions, and reaction-time variability at the start and end of the test
- **Off-page events.** Every time the participant leaves the page during the test (switches tabs or apps, or the window loses focus) is logged as a `focus_loss` row with how long they were away and which task they were in. This appears in the report, the researcher table, and the CSV.

## Privacy and ethics

- No names, emails, schools, or IP addresses are collected. Participants are identified only by a random code they keep themselves.
- All data is stored on the participant's own device first. If Supabase is configured, completed sessions are mirrored to the database under the same anonymous code.
- Participants can stop at any time by closing the page. Only completed sessions are saved.
- The report states plainly that RememberMe is not a medical or diagnostic tool.
- **Before any data is collected from real participants, the project must have Scientific Review Committee (SRC) / IRB approval and signed parental consent and student assent forms as required by ISEF and NCSEF rules.**

## Tech stack

- React 19 + TypeScript, bundled with Vite
- Tailwind CSS v4 (design tokens in `src/index.css`, with a full dark mode)
- React Router
- Supabase (Postgres) as an optional mirror, with row-level security so the browser can only insert
- Hosted on Vercel

## Project structure

```
src/
  App.tsx                 routes + opening splash screen
  components/
    Layout.tsx            header, footer, theme toggle, step indicator
    Splash.tsx            opening screen (door swings open, skippable)
    Bars.tsx, Likert.tsx  small UI pieces
  pages/
    Home.tsx              hero, "Start here" grid, how it works, the science
    Consent.tsx  GradeSelect.tsx  PreSurvey.tsx  PostSurvey.tsx
    Test.tsx              runs the four tasks, 20-minute cap, off-page tracking
    Report.tsx            per-session results and recommendations
    Dashboard.tsx         all sessions for a code, trends, badges
    Researcher.tsx        password-gated summary table and CSV export
  tasks/
    GoNoGo.tsx  DigitSpan.tsx  DoorwayTask.tsx
  lib/
    types.ts              Session / TrialRecord shapes
    scoring.ts            everything that turns trials into numbers
    recommendations.ts    plain-language, rule-based study tips
    storage.ts            local-first persistence
    supabase.ts           optional mirror + researcher export
    csv.ts                flat CSV export, one row per trial
    codes.ts              participant codes and ids
    theme.ts              light / dark / system
  data/stimuli.ts         objects, lures, rooms
supabase/schema.sql       tables, RLS, and the two export functions
```

## Running it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run lint       # oxlint
```

The app works with no environment variables at all. Everything is stored in the browser.

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_RESEARCHER_PASSWORD` | Password for the `/researcher` page. Defaults to `change-me`, so set it. |
| `VITE_SUPABASE_URL` | Supabase project URL. Optional. |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key. Optional. |

If the project is linked to Supabase through the Vercel Marketplace, the integration sets `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and the `NEXT_PUBLIC_` variants instead. `vite.config.ts` accepts any of those names, so no renaming is needed. Only the URL and anon key are ever exposed to the browser.

Copy `.env.example` to `.env.local` for local development. `.env*` files are git-ignored.

## Database (Supabase)

1. Create a Supabase project (or add it from the Vercel Marketplace).
2. Open the SQL editor and run `supabase/schema.sql` once. It creates `sessions`, `trials`, and `research_config`, turns on row-level security, and defines two functions:
   - `sessions_for_code(code)` so a participant can load their own past sessions on a new device
   - `export_sessions(pw)` for the researcher export
3. Replace the researcher password placeholder in the SQL before running it.

The browser can only insert rows. All reads go through those two functions.

## Deploying

The site is deployed on Vercel. Pushing to `main` on GitHub, or running `vercel --prod` from the project folder, creates a production deployment. Set the environment variables above in the Vercel project settings for Production and Preview.

## Exporting data

Open `/researcher`, enter the password, and download the CSV. One row per trial, with session and survey fields repeated on each row so it drops straight into a spreadsheet, R, or Python.

Key columns: `participant_code`, `session_id`, `grade_band`, `task`, `trial_index`, `condition`, `stimulus`, `item_type`, `response`, `correct`, `rt_ms`, `timestamp`, `extra_json`, the pre- and post-survey answers, `timed_out`, and `app_version`. Rows with `item_type = focus_loss` are off-page events; `rt_ms` on those rows is the time away in milliseconds.

## Roadmap

- Restyle the consent, survey, test, dashboard, and report pages to match the new home page
- Pilot with a small group after SRC approval, then tune trial counts to fit comfortably in 20 minutes
- Analysis notebook: paired comparisons across the three conditions, split by grade band
- Optional Spanish translation of participant-facing text

---

Built by Cherryontop-17 for NCSEF 2027.
