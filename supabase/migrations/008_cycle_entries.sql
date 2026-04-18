create table if not exists public.cycle_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  start_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cycle_entries_user_start unique (user_id, start_date)
);

create index if not exists idx_cycle_entries_user_start on public.cycle_entries(user_id, start_date desc);

alter table public.cycle_entries enable row level security;

create policy "Client can select own cycle entries"
on public.cycle_entries
for select
using (auth.uid() = user_id);

create policy "Client can insert own cycle entries"
on public.cycle_entries
for insert
with check (auth.uid() = user_id);

create policy "Client can update own cycle entries"
on public.cycle_entries
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Client can delete own cycle entries"
on public.cycle_entries
for delete
using (auth.uid() = user_id);
