-- Paid subscribers, synced from Stripe webhooks. Keyed by normalized email so it
-- lines up with how `analyses` is keyed. Only the service-role client (webhook +
-- the /analyze gate) ever touches this table; authenticated users never read it
-- directly, so RLS is on with NO policies (service role bypasses RLS).

create table if not exists public.subscribers (
  email                   text primary key,           -- normalized lowercase
  stripe_customer_id      text unique,
  stripe_subscription_id  text,
  status                  text not null default 'inactive',
                          -- mirrors Stripe subscription.status:
                          -- active | trialing | past_due | canceled | unpaid | incomplete | ...
  current_period_end      timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

alter table public.subscribers enable row level security;
-- Intentionally no policies: anon/authenticated have no access. All reads/writes
-- go through the service-role key on the server.
