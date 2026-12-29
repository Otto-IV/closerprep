-- One row per analyzed call.
--
-- Row-level security is on without any policies, so the public key can't read or
-- write this table. The server uses the service-role key, which bypasses it.

create table public.analyses (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  email         text not null,
  transcript    text not null,

  status        text not null default 'processing',  -- processing, done or error
  error         text,
  analysis      jsonb not null,
  overall_grade text not null,
  metadata      jsonb not null default '{}'::jsonb,  -- model, detected seller

  -- 1 = needs work, 2 = adequate, 3 = strong
  score_discovery_depth         smallint,
  score_pitch_problem_alignment smallint,
  score_objection_handling      smallint,
  score_talk_listen_ratio       smallint,
  score_commitment_next_steps   smallint,
  score_prospect_engagement     smallint
);

create index analyses_email_created_idx
  on public.analyses (email, created_at desc);

alter table public.analyses enable row level security;
