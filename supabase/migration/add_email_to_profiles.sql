-- Add email column to profiles table for easier face login
alter table public.profiles add column if not exists email text;

-- Add password column for password-free face login
alter table public.profiles add column if not exists face_login_password text;

-- Create an index on email for faster lookups
create index if not exists profiles_email_idx on public.profiles(email);

-- Update trigger to automatically set email from auth.users
create or replace function public.handle_profile_email()
returns trigger as $$
begin
  -- Get email from auth.users and set it in the profile
  select email into new.email
  from auth.users
  where id = new.id;
  
  return new;
end;
$$ language plpgsql security definer;

-- Create trigger that runs before insert or update
drop trigger if exists set_profile_email on public.profiles;
create trigger set_profile_email
  before insert or update on public.profiles
  for each row
  execute function public.handle_profile_email();

-- Backfill existing profiles with email
update public.profiles p
set email = u.email
from auth.users u
where p.id = u.id and p.email is null;
