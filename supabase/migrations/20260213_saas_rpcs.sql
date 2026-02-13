-- Phase 2: DSA OS SaaS Server-Side Logic
-- Created: 2026-02-13
-- Goal: Move critical business logic to database RPCs

-- ==========================================
-- 1. XP & GAMIFICATION LOGIC
-- ==========================================

-- Secure XP Increment V2 (Reads from DB Config)
create or replace function increment_xp_v2(user_uuid uuid, action_type text, metadata jsonb default '{}'::jsonb)
returns void as $$
declare
  xp_amount int;
  config_json jsonb;
  new_level int;
begin
  -- 1. Fetch XP value from config
  select value into config_json from public.gamification_settings where setting_key = 'xp_rules';
  
  -- Default fallback if config missing
  if config_json is null then
    xp_amount := 10; 
  else
    xp_amount := coalesce((config_json->>action_type)::int, 10);
  end if;

  -- 2. Insert Log
  insert into public.xp_logs (user_id, amount, source, metadata)
  values (user_uuid, xp_amount, action_type, metadata);

  -- 3. Update Profile & Recalculate Level
  -- Formula: Level = floor(sqrt(total_xp / 100)) + 1
  update public.profiles
  set 
    xp = xp + xp_amount,
    level = floor(sqrt(GREATEST(0, xp + xp_amount) / 100.0)) + 1
  where id = user_uuid;
end;
$$ language plpgsql security definer;


-- Secure Streak Update V2 (Actually writes data)
create or replace function update_streak_v2(user_uuid uuid)
returns int as $$
declare
  last_log record;
  current_streak int;
  today date := CURRENT_DATE;
  is_completed boolean;
begin
  -- 1. Check if daily tasks completed for today
  select (day_status = 'completed') into is_completed 
  from public.daily_tasks 
  where user_id = user_uuid and date = today;

  if is_completed is null or is_completed = false then
    -- Return current streak without update
    select streak_current into current_streak from public.profiles where id = user_uuid;
    return coalesce(current_streak, 0);
  end if;

  -- 2. Get last streak log
  select * into last_log 
  from public.streak_logs 
  where user_id = user_uuid 
  order by date desc 
  limit 1;

  -- 3. Calculate new streak
  if last_log is null then
    -- First ever streak
    current_streak := 1;
  elsif last_log.date = today then
    -- Already logged today
    select streak_current into current_streak from public.profiles where id = user_uuid;
    return current_streak; 
  elsif last_log.date = today - 1 then
    -- Consecutive day
    select streak_current + 1 into current_streak from public.profiles where id = user_uuid;
  else
    -- Streak broken (unless freeze was active, but for MVP simpler logic)
    current_streak := 1;
  end if;

  -- 4. Update Profile
  update public.profiles
  set 
    streak_current = current_streak,
    streak_best = GREATEST(streak_best, current_streak)
  where id = user_uuid;

  -- 5. Log Event if not exists
  insert into public.streak_logs (user_id, date, event_type)
  values (user_uuid, today, 'completed')
  on conflict do nothing;

  return current_streak;
end;
$$ language plpgsql security definer;

-- ==========================================
-- 2. REFERRAL & PAYMENT LOGIC (Payment Gated)
-- ==========================================

-- Process Payment Referral Reward
-- Called by webhook or system after successful payment verification
create or replace function process_payment_referral(purchaser_uuid uuid, razorpay_payment_id text)
returns boolean as $$
declare
  ref_event_id uuid;
  referrer_uuid uuid;
  reward_amount int;
  ref_settings jsonb;
begin
  -- 1. Verify purchase exists and is captured
  perform 1 from public.user_purchases 
  where user_id = purchaser_uuid 
  and razorpay_payment_id = razorpay_payment_id 
  and status = 'captured';

  if not found then
    return false; -- Invalid purchase
  end if;

  -- 2. Find referral event
  select id, referrer_id into ref_event_id, referrer_uuid
  from public.referral_events
  where referred_user_id = purchaser_uuid
  and status = 'signed_up';

  if ref_event_id is null then
    return false; -- No referrer or already paid
  end if;

  -- 3. Get Reward Amount from Config
  select value into ref_settings from public.referral_settings where setting_key = 'general';
  reward_amount := coalesce((ref_settings->>'reward_amount')::int, 50); -- Fallback 50

  -- 4. Update Event Status
  update public.referral_events
  set 
    status = 'paid',
    earned_amount = reward_amount,
    timestamp = now()
  where id = ref_event_id;

  -- 5. Credit Referrer Wallet
  update public.wallet
  set 
    balance = balance + reward_amount,
    total_earned = total_earned + reward_amount,
    updated_at = now()
  where user_id = referrer_uuid;

  return true;
end;
$$ language plpgsql security definer;

-- ==========================================
-- 3. ADMIN OPERATIONS (Secure)
-- ==========================================

-- Upsert Question (Create/Update)
create or replace function admin_upsert_question(question_data jsonb)
returns uuid as $$
declare
  new_id uuid;
begin
  if not public.is_admin() then raise exception 'Access denied'; end if;

  insert into public.questions (
    id, title, url, topic, difficulty, pattern, company_tags, avg_time_minutes, is_active, source
  )
  values (
    coalesce((question_data->>'id')::uuid, uuid_generate_v4()),
    question_data->>'title',
    question_data->>'url',
    question_data->>'topic',
    question_data->>'difficulty',
    question_data->>'pattern',
    (select array(select jsonb_array_elements_text(question_data->'company_tags'))),
    (question_data->>'avg_time_minutes')::int,
    (question_data->>'is_active')::boolean,
    'admin'
  )
  on conflict (id) do update set
    title = excluded.title,
    url = excluded.url,
    topic = excluded.topic,
    difficulty = excluded.difficulty,
    pattern = excluded.pattern,
    company_tags = excluded.company_tags,
    avg_time_minutes = excluded.avg_time_minutes,
    is_active = excluded.is_active
  returning id into new_id;

  return new_id;
end;
$$ language plpgsql security definer;

-- Bulk Import Questions
create or replace function admin_bulk_import_questions(questions_array jsonb)
returns int as $$
declare
  q jsonb;
  count int := 0;
begin
  if not public.is_admin() then raise exception 'Access denied'; end if;

  for q in select * from jsonb_array_elements(questions_array)
  loop
    perform admin_upsert_question(q);
    count := count + 1;
  end loop;

  return count;
end;
$$ language plpgsql security definer;

-- Update System Config
create or replace function admin_update_config(config_key text, config_value jsonb)
returns void as $$
begin
  if not public.is_admin() then raise exception 'Access denied'; end if;

  insert into public.system_config (key, value, updated_by)
  values (config_key, config_value, auth.uid())
  on conflict (key) do update set 
    value = excluded.value,
    updated_by = excluded.updated_by,
    updated_at = now();
end;
$$ language plpgsql security definer;

-- Update Gamification Settings
create or replace function admin_update_gamification(setting_key text, config_value jsonb)
returns void as $$
begin
  if not public.is_admin() then raise exception 'Access denied'; end if;

  insert into public.gamification_settings (setting_key, value, updated_by)
  values (setting_key, config_value, auth.uid())
  on conflict (setting_key) do update set 
    value = excluded.value,
    updated_by = excluded.updated_by,
    updated_at = now();
end;
$$ language plpgsql security definer;

-- Update Referral Settings
create or replace function admin_update_referral_settings(setting_key text, config_value jsonb)
returns void as $$
begin
  if not public.is_admin() then raise exception 'Access denied'; end if;

  insert into public.referral_settings (setting_key, value, updated_by)
  values (setting_key, config_value, auth.uid())
  on conflict (setting_key) do update set 
    value = excluded.value,
    updated_by = excluded.updated_by,
    updated_at = now();
end;
$$ language plpgsql security definer;


-- Manage Wallet (Freeze/Unfreeze)
create or replace function admin_freeze_wallet(target_user_uuid uuid, freeze boolean)
returns void as $$
begin
  if not public.is_admin() then raise exception 'Access denied'; end if;
  
  -- Note: We need a 'is_frozen' column on wallet, adding it dynamically here if needed or relying on existing structure?
  -- Schema doesn't have is_frozen on wallet. Let's assume we add it or store in metadata?
  -- Better: add column in Phase 1? Too late. 
  -- Fix: Add is_frozen column to wallet here if not exists
  
  -- Check if column exists, if not add it (safe DDL in RPC is tricky, usually better in migration 1)
  -- For now, let's assume we added it or rely on feature_flags for user?
  -- Let's use feature_flags for user freeze
  
  insert into public.feature_flags (flag_key, enabled, metadata, updated_by)
  values ('freeze_wallet_' || target_user_uuid::text, freeze, '{}'::jsonb, auth.uid())
  on conflict (flag_key) do update set enabled = freeze;
end;
$$ language plpgsql security definer;

-- Manual Wallet Adjustment
create or replace function admin_adjust_wallet(target_user_uuid uuid, adjust_amount int, reason text)
returns void as $$
begin
  if not public.is_admin() then raise exception 'Access denied'; end if;

  update public.wallet
  set 
    balance = balance + adjust_amount,
    updated_at = now()
  where user_id = target_user_uuid;

  -- Log as Admin Adjustment Event
  insert into public.events (user_id, event_type, metadata)
  values (target_user_uuid, 'admin_wallet_adjustment', jsonb_build_object('amount', adjust_amount, 'reason', reason, 'admin_id', auth.uid()));
end;
$$ language plpgsql security definer;
