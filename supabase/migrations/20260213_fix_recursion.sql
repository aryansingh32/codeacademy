-- 1. Create a secure function to check admin status (bypassing RLS)
-- This avoids the infinite recursion of checking profiles -> policy -> profiles
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 
    from public.profiles 
    where id = auth.uid() 
    and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- 2. Fix Recursive Policies on Profiles
-- Drop old recursive policies if they exist (or the ones interfering)
drop policy if exists "Admins can view all profiles" on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;

-- Re-create "Users can view own profile"
create policy "Users can view own profile" on public.profiles
for select using (auth.uid() = id);

-- Re-create "Admins can view all profiles" using the secure function
create policy "Admins can view all profiles" on public.profiles
for select using (public.is_admin());

-- 3. Fix Recursive Policies on Withdrawals
drop policy if exists "Admins can view all withdrawals" on public.withdrawals;
drop policy if exists "Admins can update withdrawals" on public.withdrawals;

create policy "Admins can view all withdrawals" on public.withdrawals
for select using (public.is_admin());

create policy "Admins can update withdrawals" on public.withdrawals
for update using (public.is_admin());

-- 4. Fix Recursive Policies on Referral Events
drop policy if exists "Admins can view all referral events" on public.referral_events;

create policy "Admins can view all referral events" on public.referral_events
for select using (public.is_admin());
