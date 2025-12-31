-- Create reminders table
create table if not exists public.reminders (
    id uuid default gen_random_uuid() primary key,
    patient_id uuid references public.profiles(id) on delete cascade not null,
    title text not null,
    description text,
    reminder_time timestamptz not null,
    repeat_pattern text check (repeat_pattern in ('once', 'daily', 'weekly', 'monthly')),
    status text check (status in ('active', 'completed', 'snoozed', 'cancelled')) default 'active',
    priority text check (priority in ('low', 'medium', 'high')) default 'medium',
    created_by uuid references public.profiles(id) on delete set null,
    created_at timestamptz default now()
);

-- Enable RLS
alter table public.reminders enable row level security;

-- Drop existing policies if they exist
drop policy if exists "Users can view their own reminders" on public.reminders;
drop policy if exists "Users can create their own reminders" on public.reminders;
drop policy if exists "Users can update their own reminders" on public.reminders;
drop policy if exists "Users can delete their own reminders" on public.reminders;

-- Create policies for reminders
create policy "Users can view their own reminders"
    on public.reminders for select
    using ( auth.uid() = patient_id or auth.uid() = created_by );

create policy "Users can create their own reminders"
    on public.reminders for insert
    with check ( auth.uid() = patient_id );

create policy "Users can update their own reminders"
    on public.reminders for update
    using ( auth.uid() = patient_id or auth.uid() = created_by );

create policy "Users can delete their own reminders"
    on public.reminders for delete
    using ( auth.uid() = patient_id or auth.uid() = created_by );

-- Create indexes for better performance
create index if not exists reminders_patient_id_idx on public.reminders(patient_id);
create index if not exists reminders_reminder_time_idx on public.reminders(reminder_time);
create index if not exists reminders_status_idx on public.reminders(status);
