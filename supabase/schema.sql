-- ── EcoLoop Database Schema ────────────────────────────────────────────────
-- Run this in the Supabase SQL Editor (once, on a fresh project).
-- Tables: connected_accounts, devices, recycling_requests, earnings
-- Triggers: init_earnings (on user create), sync_earnings (on recycling change)

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ── connected_accounts ─────────────────────────────────────────────────────
-- Tracks which e-commerce platforms a user has "connected" (mocked OAuth)
create table if not exists connected_accounts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  platform      text not null check (platform in ('amazon', 'flipkart', 'swiggy')),
  connected_at  timestamptz default now(),
  unique (user_id, platform)
);

-- ── devices ────────────────────────────────────────────────────────────────
-- Represents a single purchased product from order history
create table if not exists devices (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid references auth.users(id) on delete cascade not null,
  platform                text not null check (platform in ('amazon', 'flipkart', 'swiggy')),
  order_id                text not null,
  product_title           text not null,
  product_category        text not null check (product_category in (
                            'mobile', 'laptop', 'tablet', 'camera', 'smartwatch', 'dumb'
                          )),
  bag_type                text not null check (bag_type in ('blackout', 'ecomesh')),
  purchased_at            date not null,
  lifetime_status         text not null check (lifetime_status in ('ok', 'nearing', 'overdue')) default 'ok',
  percent_used            numeric(5,2) not null default 0,
  estimated_value_paise   int not null default 0,
  recycled                boolean not null default false,
  created_at              timestamptz default now()
);

-- ── recycling_requests ─────────────────────────────────────────────────────
create table if not exists recycling_requests (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid references auth.users(id) on delete cascade not null,
  device_id             uuid references devices(id) on delete cascade not null,
  status                text not null check (status in (
                          'pending', 'driver_assigned', 'collected', 'data_wiped', 'certificate_issued'
                        )) default 'pending',
  bag_type              text not null check (bag_type in ('blackout', 'ecomesh')),
  pickup_address        text not null,
  pickup_scheduled_at   timestamptz,
  value_offered_paise   int not null default 0,
  checkout_order_ref    text,     -- which Amazon/Flipkart order triggered this
  created_at            timestamptz default now(),
  updated_at            timestamptz default now()
);

-- ── earnings ───────────────────────────────────────────────────────────────
-- Aggregate per-user earnings. Maintained automatically by triggers below.
create table if not exists earnings (
  user_id               uuid primary key references auth.users(id) on delete cascade,
  total_earned_paise    int not null default 0,
  pending_paise         int not null default 0,
  redeemed_paise        int not null default 0,
  updated_at            timestamptz default now()
);

-- ── Trigger: create earnings row when a new user signs up ─────────────────
create or replace function init_earnings()
returns trigger language plpgsql as $$
begin
  insert into earnings (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure init_earnings();

-- ── Trigger: keep earnings in sync with recycling_requests ────────────────
create or replace function sync_earnings()
returns trigger language plpgsql as $$
begin
  update earnings set
    total_earned_paise = (
      select coalesce(sum(value_offered_paise), 0) from recycling_requests
      where user_id = new.user_id and status = 'certificate_issued'
    ),
    pending_paise = (
      select coalesce(sum(value_offered_paise), 0) from recycling_requests
      where user_id = new.user_id
        and status in ('pending', 'driver_assigned', 'collected', 'data_wiped')
    ),
    updated_at = now()
  where user_id = new.user_id;
  return new;
end;
$$;

create or replace trigger on_recycling_request_change
  after insert or update on recycling_requests
  for each row execute procedure sync_earnings();

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table connected_accounts enable row level security;
alter table devices enable row level security;
alter table recycling_requests enable row level security;
alter table earnings enable row level security;

-- Users can only see and modify their own rows
create policy "own connected_accounts" on connected_accounts
  for all using (auth.uid() = user_id);

create policy "own devices" on devices
  for all using (auth.uid() = user_id);

create policy "own recycling_requests" on recycling_requests
  for all using (auth.uid() = user_id);

create policy "own earnings" on earnings
  for all using (auth.uid() = user_id);
