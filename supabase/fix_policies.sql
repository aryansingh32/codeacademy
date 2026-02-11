-- Add INSERT policy for profiles (required for upsert)
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Ensure user_settings INSERT policy exists (it should, but safety first)
drop policy if exists "Users can insert own settings" on public.user_settings;
create policy "Users can insert own settings" on public.user_settings for insert with check (auth.uid() = user_id);
