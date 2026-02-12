-- Security Fixes Migration
-- Created: 2026-02-12
-- Goal: Fix Race Conditions and Security Vulnerabilities

-- 1. Secure XP Increment RPC (Fixes AwardXP Race Condition)
create or replace function increment_xp(user_uuid uuid, xp_amount int, source_type text, metadata jsonb default '{}'::jsonb)
returns void as $$
begin
  -- 1. Insert Log
  insert into public.xp_logs (user_id, amount, source, metadata)
  values (user_uuid, xp_amount, source_type, metadata);

  -- 2. Update Profile & Recalculate Level
  -- Formula: Level = floor(sqrt(total_xp / 100)) + 1
  update public.profiles
  set 
    xp = xp + xp_amount,
    level = floor(sqrt(GREATEST(0, xp + xp_amount) / 100.0)) + 1
  where id = user_uuid;
end;
$$ language plpgsql security definer;

-- 2. Secure Insurance Purchase RPC (Fixes Balance Race Condition)
create or replace function buy_streak_insurance(user_uuid uuid, cost int)
returns boolean as $$
declare
  current_coins int;
begin
  -- Lock the row to prevent concurrent reads
  select coins into current_coins from public.profiles where id = user_uuid for update;
  
  if current_coins < cost then
    return false;
  end if;

  update public.profiles 
  set coins = coins - cost 
  where id = user_uuid;

  insert into public.events (user_id, event_type, metadata)
  values (user_uuid, 'streak_insurance_purchased', jsonb_build_object('cost', cost));

  return true;
end;
$$ language plpgsql security definer;

-- 3. Secure Withdrawal Request RPC (Fixes Client-Side Validation Vulnerability)
create or replace function request_withdrawal(user_uuid uuid, withdraw_amount int, upi_addr text)
returns boolean as $$
declare
  avail_balance int;
begin
  -- Lock wallet row
  select balance into avail_balance from public.wallet where user_id = user_uuid for update;

  if avail_balance < withdraw_amount then
    return false;
  end if;

  -- Deduct immediately (hold funds pattern)
  update public.wallet 
  set balance = balance - withdraw_amount 
  where user_id = user_uuid;

  -- Create request
  insert into public.withdrawals (user_id, amount, upi_id, status)
  values (user_uuid, withdraw_amount, upi_addr, 'pending');

  return true;
end;
$$ language plpgsql security definer;

-- 4. Admin RLS Policies (Fixes Invisible Admin Data)
-- Allow admins to view/update all withdrawals
create policy "Admins can view all withdrawals" on public.withdrawals for select 
using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can update withdrawals" on public.withdrawals for update
using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Allow admins to view all profiles
create policy "Admins can view all profiles" on public.profiles for select
using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Allow admins to view all referral events
create policy "Admins can view all referral events" on public.referral_events for select
using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
