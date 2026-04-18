insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Authenticated users can read own document files" on storage.objects;
drop policy if exists "Authenticated users can upload own document files" on storage.objects;
drop policy if exists "Authenticated users can update own document files" on storage.objects;
drop policy if exists "Authenticated users can delete own document files" on storage.objects;

create policy "Authenticated users can read own document files"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users can upload own document files"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users can update own document files"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users can delete own document files"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = auth.uid()::text
);
