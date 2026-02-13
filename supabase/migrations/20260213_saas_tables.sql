-- Phase 1: DSA OS SaaS Database Overhaul
-- Created: 2026-02-13
-- Goal: Transform client-side prototype into admin-controlled SaaS

-- ==========================================
-- 1. NEW CORE TABLES (Config & Settings)
-- ==========================================

-- System Config (Key-Value Strings/JSON for global settings)
create table if not exists public.system_config (
  key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  updated_by uuid references public.profiles(id)
);

-- Gamification Settings (XP rules, streak rules)
create table if not exists public.gamification_settings (
  setting_key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  updated_by uuid references public.profiles(id)
);

-- Referral Settings (Rewards, limits)
create table if not exists public.referral_settings (
  setting_key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  updated_by uuid references public.profiles(id)
);

-- Feature Flags (Toggle features system-wide or per-user strategies)
create table if not exists public.feature_flags (
  flag_key text primary key,
  enabled boolean default false,
  metadata jsonb default '{}'::jsonb,
  description text,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  updated_by uuid references public.profiles(id)
);

-- Badges Config (Admin-defined badges)
create table if not exists public.badges_config (
  key text primary key,
  name text not null,
  icon text not null,
  description text,
  requirement jsonb not null, -- e.g. {"type": "streak", "value": 7}
  xp_bonus integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Categories Config (Admin-defined categories)
create table if not exists public.categories_config (
  key text primary key,
  name text not null,
  icon text not null,
  color text default '#3b82f6',
  xp_multiplier numeric(3,1) default 1.0,
  description text,
  sort_order integer default 0,
  is_active boolean default true
);

-- Roadmaps (Admin-defined learning paths)
create table if not exists public.roadmaps (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  level text check (level in ('Beginner', 'Intermediate', 'Advanced')),
  topics jsonb default '[]'::jsonb, -- Ordered list of topic keys
  milestones jsonb default '[]'::jsonb,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  created_by uuid references public.profiles(id)
);

-- User Purchases (Payment verification)
create table if not exists public.user_purchases (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  plan_id uuid references public.pricing_plans(id),
  razorpay_payment_id text unique,
  razorpay_order_id text,
  amount integer not null, -- In smallest currency unit (paise)
  currency text default 'INR',
  status text default 'pending' check (status in ('pending', 'captured', 'failed', 'refunded')),
  metadata jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- ==========================================
-- 2. ENHANCE EXISTING TABLES
-- ==========================================

-- Questions: Add metadata for admin control & import
alter table public.questions 
add column if not exists company_tags text[], -- e.g. ['Google', 'Amazon']
add column if not exists source text default 'admin', -- 'leetcode', 'gfg', 'admin'
add column if not exists is_imported boolean default false,
add column if not exists import_batch_id text,
alter column difficulty set default 'medium',
alter column is_active set default true;

-- Pricing Plans: Add SaaS features
alter table public.pricing_plans
add column if not exists description text,
add column if not exists discount_percent integer default 0,
add column if not exists trial_days integer default 0,
add column if not exists plan_type text default 'one_time' check (plan_type in ('one_time', 'subscription')),
add column if not exists sort_order integer default 0;

-- Wallet: Constraints for safety
alter table public.wallet
add constraint wallet_balance_non_negative check (balance >= 0);

-- Withdrawals: Admin tracking
alter table public.withdrawals 
add column if not exists transaction_ref text, -- e.g. UPI transaction ID
add column if not exists admin_id uuid references public.profiles(id);

-- ==========================================
-- 3. INDEXES & CONSTRAINTS
-- ==========================================

-- Performance Indexes
create index if not exists idx_questions_topic_difficulty on public.questions(topic, difficulty);
create index if not exists idx_questions_active on public.questions(is_active) where is_active = true;
create index if not exists idx_user_purchases_user on public.user_purchases(user_id);
create index if not exists idx_user_purchases_status on public.user_purchases(status);
create index if not exists idx_roadmaps_active on public.roadmaps(is_active) where is_active = true;

-- ==========================================
-- 4. RLS POLICIES (Admin Full Access, Users Read-Only)
-- ==========================================

-- Enable RLS on new tables
alter table public.system_config enable row level security;
alter table public.gamification_settings enable row level security;
alter table public.referral_settings enable row level security;
alter table public.feature_flags enable row level security;
alter table public.badges_config enable row level security;
alter table public.categories_config enable row level security;
alter table public.roadmaps enable row level security;
alter table public.user_purchases enable row level security;

-- Config Tables: Public Read, Admin Write
create policy "Public can read system config" on public.system_config for select using (true);
create policy "Admins can update system config" on public.system_config for all using (public.is_admin());

create policy "Public can read gamification settings" on public.gamification_settings for select using (true);
create policy "Admins can update gamification settings" on public.gamification_settings for all using (public.is_admin());

create policy "Public can read referral settings" on public.referral_settings for select using (true);
create policy "Admins can update referral settings" on public.referral_settings for all using (public.is_admin());

create policy "Public can read feature flags" on public.feature_flags for select using (true);
create policy "Admins can update feature flags" on public.feature_flags for all using (public.is_admin());

create policy "Public can read badges" on public.badges_config for select using (true);
create policy "Admins can update badges" on public.badges_config for all using (public.is_admin());

create policy "Public can read categories" on public.categories_config for select using (true);
create policy "Admins can update categories" on public.categories_config for all using (public.is_admin());

create policy "Public can read roadmaps" on public.roadmaps for select using (true);
create policy "Admins can update roadmaps" on public.roadmaps for all using (public.is_admin());

-- User Purchases: Users Read Own, Admin Read All
create policy "Users can view own purchases" on public.user_purchases for select using (auth.uid() = user_id);
create policy "Admins can view all purchases" on public.user_purchases for select using (public.is_admin());
-- Only system (via RPC) or Admin should insert/update purchases. 
-- We'll allow admins to crud for manual entry.
create policy "Admins can update purchases" on public.user_purchases for all using (public.is_admin());
