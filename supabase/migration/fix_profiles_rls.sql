-- Fix RLS policies for profiles table
-- Run this in Supabase SQL Editor

-- First, enable RLS on profiles table
alter table public.profiles enable row level security;

-- Drop existing policies if they exist (to avoid conflicts)
drop policy if exists "Public profiles are viewable by the owner." on public.profiles;
drop policy if exists "Users can insert their own profile." on public.profiles;
drop policy if exists "Users can update own profile." on public.profiles;
drop policy if exists "Enable insert access for testing" on public.profiles;

-- Create the correct policies
create policy "Public profiles are viewable by the owner."
    on public.profiles for select
    using ( auth.uid() = id );

create policy "Users can insert their own profile."
    on public.profiles for insert
    with check ( auth.uid() = id );

create policy "Users can update own profile."
    on public.profiles for update
    using ( auth.uid() = id );
