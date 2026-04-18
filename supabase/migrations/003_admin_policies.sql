create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.user_id = auth.uid()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "Users can read own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

create policy "Client can read own profile or admin can read all profiles"
on public.profiles
for select
using (auth.uid() = user_id or public.is_admin());

create policy "Client can insert own profile or admin can insert any profile"
on public.profiles
for insert
with check (auth.uid() = user_id or public.is_admin());

create policy "Client can update own profile or admin can update all profiles"
on public.profiles
for update
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "Only admin can delete profiles"
on public.profiles
for delete
using (public.is_admin());

drop policy if exists "Users can read own documents" on public.documents;
drop policy if exists "Users can insert own documents" on public.documents;
drop policy if exists "Users can update own documents" on public.documents;

create policy "Client can read own documents or admin can read all documents"
on public.documents
for select
using (auth.uid() = client_id or public.is_admin());

create policy "Client can insert own documents or admin can insert any documents"
on public.documents
for insert
with check (auth.uid() = client_id or public.is_admin());

create policy "Client can update own documents or admin can update all documents"
on public.documents
for update
using (auth.uid() = client_id or public.is_admin())
with check (auth.uid() = client_id or public.is_admin());

create policy "Client can delete own documents or admin can delete any documents"
on public.documents
for delete
using (auth.uid() = client_id or public.is_admin());

drop policy if exists "Users can read own checkups" on public.checkups;
drop policy if exists "Users can insert own checkups" on public.checkups;
drop policy if exists "Users can update own checkups" on public.checkups;

create policy "Client can read own checkups or admin can read all checkups"
on public.checkups
for select
using (auth.uid() = client_id or public.is_admin());

create policy "Client can insert own checkups or admin can insert any checkups"
on public.checkups
for insert
with check (auth.uid() = client_id or public.is_admin());

create policy "Client can update own checkups or admin can update all checkups"
on public.checkups
for update
using (auth.uid() = client_id or public.is_admin())
with check (auth.uid() = client_id or public.is_admin());

create policy "Client can delete own checkups or admin can delete any checkups"
on public.checkups
for delete
using (auth.uid() = client_id or public.is_admin());
