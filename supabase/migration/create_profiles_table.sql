-- Create a table for public profiles
create table if not exists public.profiles (
    id uuid references auth.users on delete cascade,
    full_name text,
    role text check (role in ('patient', 'guardian')),
    date_of_birth date,
    phone text,
    avatar_url text,
    created_at timestamptz default now(),
    updated_at timestamptz default now(),
    primary key (id)
);

-- Set up Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Create policies
create policy "Public profiles are viewable by the owner."
    on profiles for select
    using ( auth.uid() = id );

create policy "Users can insert their own profile."
    on profiles for insert
    with check ( auth.uid() = id );

create policy "Users can update own profile."
    on profiles for update
    using ( auth.uid() = id );

-- Create memories table
create table if not exists public.memories (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade,
    title text not null,
    description text,
    image_url text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Set up RLS for memories
alter table public.memories enable row level security;

-- Create policies for memories
create policy "Users can view their own memories"
    on memories for select
    using ( auth.uid() = user_id );

create policy "Users can create their own memories"
    on memories for insert
    with check ( auth.uid() = user_id );

create policy "Users can update their own memories"
    on memories for update
    using ( auth.uid() = user_id );

create policy "Users can delete their own memories"
    on memories for delete
    using ( auth.uid() = user_id );