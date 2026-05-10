-- BioAgent — Supabase Schema
-- Run this in Supabase SQL Editor

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  session_id text unique not null,
  target text not null,
  created_at timestamptz default now(),
  previous_queries jsonb default '[]'::jsonb,
  generated_reports jsonb default '[]'::jsonb
);

-- Index for fast session lookup
create index if not exists idx_sessions_session_id on sessions(session_id);
