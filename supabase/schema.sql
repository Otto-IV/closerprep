-- CloserPrep — stored analyses (plan §3 Option B).
-- Run this in the Supabase dashboard SQL editor (Project: closerprep).
-- All app access is server-side via the service-role key, which bypasses RLS.
-- RLS is enabled with NO anon/authenticated policies, so the table is private;
-- permalink privacy comes from the unguessable UUID id (rows hold real transcripts).

create table if not exists public.analyses (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  email       text not null,
  transcript  text not null,
  analysis    jsonb not null,
  overall_grade text not null,

  -- Async job lifecycle: 'processing' -> 'done' | 'error'. The analysis runs
  -- off the request path (Next after()), because a long synchronous response
  -- is severed by Vercel's edge before maxDuration is reached.
  status      text not null default 'processing',
  error       text,

  -- Numeric dimension scores (needs_work=1, adequate=2, strong=3) for the
  -- future cross-call analytics dashboard. Discrete columns so trends are
  -- plain SQL (avg per dimension over time), not jsonb digging.
  score_discovery_depth        smallint,
  score_pitch_problem_alignment smallint,
  score_objection_handling     smallint,
  score_talk_listen_ratio      smallint,
  score_commitment_next_steps  smallint,
  score_prospect_engagement    smallint,

  -- model, detected seller label/confidence, etc.
  metadata    jsonb not null default '{}'::jsonb
);

-- "All analyses for this email, newest first" (future cross-call view).
create index if not exists analyses_email_created_idx
  on public.analyses (email, created_at desc);

alter table public.analyses enable row level security;
-- No policies on purpose: only the service role (server-side) may read/write.
