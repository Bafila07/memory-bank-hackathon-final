-- Disable email confirmation requirement for development
-- Run this in Supabase SQL Editor

-- This allows users to sign up and login immediately without email confirmation
-- WARNING: Only use this for development/testing, not production!

-- Note: This is a project-level setting that needs to be changed in the Supabase Dashboard
-- Go to: Authentication → Settings → Email Auth
-- Turn OFF "Enable email confirmations"

-- For now, we'll create a function to auto-confirm users on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  -- Auto-confirm email
  update auth.users
  set email_confirmed_at = now()
  where id = new.id and email_confirmed_at is null;
  
  -- Create profile
  insert into public.profiles (id, full_name, role, created_at, updated_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'User'),
    coalesce(new.raw_user_meta_data->>'role', 'patient'),
    now(),
    now()
  )
  on conflict (id) do nothing;
  
  return new;
end;
$$;

-- Create trigger on auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
