alter table public.documents
add column if not exists checkup_id uuid references public.checkups(id) on delete set null;

create index if not exists idx_documents_checkup_id on public.documents(checkup_id);
