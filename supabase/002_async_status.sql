-- Adds async-job lifecycle columns to the existing analyses table.
-- Run this in the Supabase dashboard SQL editor (project: closerprep).
-- Additive only (ADD COLUMN) — safe, no data loss.

alter table public.analyses
  add column if not exists status text not null default 'processing';

alter table public.analyses
  add column if not exists error text;
