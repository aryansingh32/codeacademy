-- 1. Secure RPC for Processing Referrals (Attribution)
-- Handles the issue where new users cannot insert referral_events for themselves if the policy requires auth.uid() = referrer_id
create or replace function process_referral_signup(ref_code text)
returns boolean as $$
declare
  referrer_uuid uuid;
  new_user_uuid uuid;
begin
  new_user_uuid := auth.uid();
  
  -- Find the referrer
  select user_id into referrer_uuid
  from public.referral_codes
  where code = ref_code;

  if referrer_uuid is null then
    return false; -- Invalid code
  end if;

  -- Prevent self-referral
  if referrer_uuid = new_user_uuid then
    return false;
  end if;

  -- Insert event (Security Definer allows this even if RLS blocks public insert)
  insert into public.referral_events (referrer_id, referred_user_id, status, device_fp)
  values (referrer_uuid, new_user_uuid, 'signed_up', 'anonymous');

  return true;
end;
$$ language plpgsql security definer;

-- 2. Secure RPC for Verifying Referrals (Atomic Wallet Update)
-- Prevents race conditions during wallet updates
create or replace function verify_referral_reward(event_id uuid)
returns boolean as $$
declare
  ref_event record;
begin
  -- Check if admin
  if not public.is_admin() then
    raise exception 'Access denied';
  end if;

  select * into ref_event from public.referral_events where id = event_id;
  
  if ref_event is null or ref_event.status = 'verified' then
    return false;
  end if;

  -- Update event status
  update public.referral_events 
  set status = 'verified' 
  where id = event_id;

  -- Atomic increment of wallet (Award 50 coins/rupees)
  update public.wallet
  set 
    balance = balance + 50,
    total_earned = total_earned + 50,
    updated_at = now()
  where user_id = ref_event.referrer_id;

  return true;
end;
$$ language plpgsql security definer;

-- 3. Secure RPC for Rejecting Withdrawal (Atomic Refund)
create or replace function reject_withdrawal_refund(p_withdrawal_id uuid, p_admin_note text)
returns boolean as $$
declare
  w_record record;
begin
  -- Check if admin
  if not public.is_admin() then
    raise exception 'Access denied';
  end if;

  select * into w_record from public.withdrawals where id = p_withdrawal_id for update;

  if w_record is null or w_record.status != 'pending' then
    return false;
  end if;

  -- Update withdrawal status
  update public.withdrawals
  set 
    status = 'rejected',
    admin_note = p_admin_note,
    processed_at = now()
  where id = p_withdrawal_id;

  -- Refund balance atomically
  update public.wallet
  set 
    balance = balance + w_record.amount,
    updated_at = now()
  where user_id = w_record.user_id;

  return true;
end;
$$ language plpgsql security definer;

-- 4. Fix Referral Events RLS for robustness
-- Allow system to read/write, but for users:
-- Referrer can view their own referrals (already exists)
-- Referred user should theoretically be able to view their own signup status? logic suggests yes.
create policy "Referred users can view own link" on public.referral_events
for select using (auth.uid() = referred_user_id);
