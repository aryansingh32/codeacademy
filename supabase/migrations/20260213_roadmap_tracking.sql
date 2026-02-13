-- Phase 5: Roadmap Tracking & Progress
-- Created: 2026-02-13

-- 1. Enhance Roadmaps Table (Add 'steps' for detailed task list)
alter table public.roadmaps
add column if not exists steps jsonb default '[]'::jsonb, -- Array of { title, type, xp, reference_id }
add column if not exists category_id text references public.categories_config(key);

-- 2. Link User to Active Roadmap
alter table public.profiles
add column if not exists active_roadmap_id uuid references public.roadmaps(id);

-- 3. Track User Progress on Roadmap
create table if not exists public.user_roadmap_progress (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  roadmap_id uuid references public.roadmaps(id) not null,
  current_step_index integer default 0,
  completed_steps jsonb default '[]'::jsonb, -- Array of step indices or IDs
  started_at timestamp with time zone default now(),
  last_updated_at timestamp with time zone default now(),
  unique(user_id, roadmap_id)
);

-- 4. RLS for Progress
alter table public.user_roadmap_progress enable row level security;

create policy "Users can view own progress" 
on public.user_roadmap_progress for select 
using (auth.uid() = user_id);

create policy "Users can update own progress" 
on public.user_roadmap_progress for all 
using (auth.uid() = user_id);

create policy "Admins can view all progress" 
on public.user_roadmap_progress for select 
using (public.is_admin());
