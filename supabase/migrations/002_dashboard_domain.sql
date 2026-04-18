alter table public.profiles
  add column if not exists phone text,
  add column if not exists birth_date date,
  add column if not exists gender text,
  add column if not exists country text,
  add column if not exists city text,
  add column if not exists status text not null default 'active';

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null,
  description text,
  file_url text,
  file_path text,
  file_type text,
  document_date date,
  created_at timestamptz not null default now()
);

create index if not exists idx_documents_client_id on public.documents(client_id);
create index if not exists idx_documents_document_date on public.documents(document_date desc);

alter table public.documents enable row level security;

create policy "Users can read own documents"
on public.documents
for select
using (auth.uid() = client_id);

create policy "Users can insert own documents"
on public.documents
for insert
with check (auth.uid() = client_id);

create policy "Users can update own documents"
on public.documents
for update
using (auth.uid() = client_id)
with check (auth.uid() = client_id);

create table if not exists public.checkups (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  status text not null default 'planned',
  description text,
  event_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_checkups_client_id on public.checkups(client_id);
create index if not exists idx_checkups_event_date on public.checkups(event_date desc);

alter table public.checkups enable row level security;

create policy "Users can read own checkups"
on public.checkups
for select
using (auth.uid() = client_id);

create policy "Users can insert own checkups"
on public.checkups
for insert
with check (auth.uid() = client_id);

create policy "Users can update own checkups"
on public.checkups
for update
using (auth.uid() = client_id)
with check (auth.uid() = client_id);
