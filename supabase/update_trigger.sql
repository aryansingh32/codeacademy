-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
declare
  username_val text;
  fullname_val text;
begin
  -- Extract metadata
  fullname_val := new.raw_user_meta_data->>'full_name';
  username_val := new.raw_user_meta_data->>'username';

  -- Fallback if username is missing
  if username_val is null then
    username_val := split_part(new.email, '@', 1);
  end if;

  -- Attempt insert, if unique violation, append random suffix (simple collision handling)
  -- Note: We can't easily catch exception inside a trigger in a way that retries, 
  -- but we can try to be proactive or just let it fail (frontend handles random suffix).
  -- We'll assume frontend sends a good random username, but as a safe fallback:
  
  insert into public.profiles (id, full_name, username)
  values (new.id, coalesce(fullname_val, 'User'), username_val)
  on conflict (id) do nothing; 
  -- We allow conflict on ID (idempotency), but conflict on username will raise error.
  -- This is fine, frontend handles uniqueness now.
  
  -- Create settings and wallet
  insert into public.user_settings (user_id) values (new.id)
  on conflict (user_id) do nothing;
  
  insert into public.wallet (user_id) values (new.id)
  on conflict (user_id) do nothing;
  
  insert into public.xp_logs (user_id, amount, source)
  values (new.id, 0, 'account_created');
  
  return new;
exception
  when others then
    -- Log error (optional) but don't block auth user creation if possible?
    -- No, we strictly need a profile. Raising exception ensures no phantom auth users.
    raise exception 'Failed to create profile: %', SQLERRM;
end;
$$ language plpgsql security definer;
