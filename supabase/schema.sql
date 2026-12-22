-- RememberMe · Supabase schema
-- Run this once in the Supabase SQL editor, then set VITE_SUPABASE_URL and
-- VITE_SUPABASE_ANON_KEY in Vercel. Replace the researcher password below.

create table if not exists public.sessions (
  id uuid primary key,
  participant_code text not null,
  grade_band text not null check (grade_band in ('7-8','9-10','11-12')),
  started_at timestamptz not null,
  completed_at timestamptz,
  timed_out boolean not null default false,
  pre jsonb,
  post jsonb,
  app_version text,
  inserted_at timestamptz not null default now()
);

create table if not exists public.trials (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.sessions(id) on delete cascade,
  participant_code text not null,
  task text not null,
  trial_index int not null,
  condition text,
  stimulus text,
  item_type text not null,
  response text,
  correct boolean,
  rt_ms int,
  "timestamp" timestamptz not null,
  extra jsonb,
  unique (session_id, task, trial_index, item_type)
);

create index if not exists trials_session_idx on public.trials(session_id);
create index if not exists sessions_code_idx on public.sessions(participant_code);

-- Row Level Security: the browser can only INSERT. Reads go through the
-- functions below so one participant can never read another's rows.
alter table public.sessions enable row level security;
alter table public.trials enable row level security;

drop policy if exists "anon insert sessions" on public.sessions;
create policy "anon insert sessions" on public.sessions for insert to anon with check (true);
drop policy if exists "anon update own session" on public.sessions;
create policy "anon update own session" on public.sessions for update to anon using (true) with check (true);

drop policy if exists "anon insert trials" on public.trials;
create policy "anon insert trials" on public.trials for insert to anon with check (true);
drop policy if exists "anon update trials" on public.trials;
create policy "anon update trials" on public.trials for update to anon using (true) with check (true);

-- Researcher secret. CHANGE THIS and keep it equal to VITE_RESEARCHER_PASSWORD.
create table if not exists public.research_config (k text primary key, v text not null);
insert into public.research_config (k, v) values ('export_password', 'change-me')
  on conflict (k) do nothing;
alter table public.research_config enable row level security; -- no policies: never readable from the browser

-- Helper: assemble a session JSON in the shape the app uses.
create or replace function public._session_json(s public.sessions)
returns jsonb language sql stable as $$
  select jsonb_build_object(
    'id', s.id,
    'participantCode', s.participant_code,
    'gradeBand', s.grade_band,
    'startedAt', s.started_at,
    'completedAt', s.completed_at,
    'timedOut', s.timed_out,
    'pre', s.pre,
    'post', s.post,
    'appVersion', s.app_version,
    'trials', coalesce((
      select jsonb_agg(jsonb_build_object(
        'task', t.task, 'trialIndex', t.trial_index, 'condition', t.condition,
        'stimulus', t.stimulus, 'itemType', t.item_type, 'response', t.response,
        'correct', t.correct, 'rtMs', t.rt_ms, 'timestamp', t."timestamp", 'extra', t.extra
      ) order by t.task, t.trial_index)
      from public.trials t where t.session_id = s.id
    ), '[]'::jsonb)
  )
$$;

-- Participant dashboard: sessions for one code.
create or replace function public.sessions_for_code(code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(public._session_json(s) order by s.started_at), '[]'::jsonb)
  from public.sessions s
  where s.participant_code = code and s.completed_at is not null
$$;

-- Researcher export: everything, gated by the password.
create or replace function public.export_sessions(pw text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if pw is distinct from (select v from public.research_config where k = 'export_password') then
    raise exception 'unauthorized';
  end if;
  return coalesce((
    select jsonb_agg(public._session_json(s) order by s.started_at)
    from public.sessions s where s.completed_at is not null
  ), '[]'::jsonb);
end $$;

grant execute on function public.sessions_for_code(text) to anon;
grant execute on function public.export_sessions(text) to anon;
