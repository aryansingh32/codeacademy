-- Fix missing column in user_projects
-- The frontend attempts to set 'started_at' but the column does not exist.
-- It seems it was intended to track when a project was started.

alter table public.user_projects 
add column if not exists started_at timestamp with time zone default timezone('utc'::text, now());
