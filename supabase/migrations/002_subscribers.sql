-- Paid plans, copied from Stripe by the webhook. Access works as in 001: the
-- server only, through the service-role key.

create table public.subscribers (
  email                  text primary key,  -- lowercase
  stripe_customer_id     text unique,
  stripe_subscription_id text,
  status                 text not null default 'inactive',  -- Stripe's status
  current_period_end     timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

alter table public.subscribers enable row level security;
