create table if not exists public.blood_pressure_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reading_date date not null,
  time_slot text not null check (time_slot in ('morning', 'evening')),
  systolic integer not null check (systolic >= 50 and systolic <= 300),
  diastolic integer not null check (diastolic >= 30 and diastolic <= 200),
  pulse integer null check (pulse is null or (pulse >= 30 and pulse <= 220)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blood_pressure_readings_user_date_slot unique (user_id, reading_date, time_slot)
);

create index if not exists idx_bp_readings_user_date on public.blood_pressure_readings(user_id, reading_date desc);

alter table public.blood_pressure_readings enable row level security;

create policy "Client can select own blood pressure readings"
on public.blood_pressure_readings
for select
using (auth.uid() = user_id);

create policy "Client can insert own blood pressure readings"
on public.blood_pressure_readings
for insert
with check (auth.uid() = user_id);

create policy "Client can update own blood pressure readings"
on public.blood_pressure_readings
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Client can delete own blood pressure readings"
on public.blood_pressure_readings
for delete
using (auth.uid() = user_id);
