-- Auto-create public.profiles when a new auth user is created.
-- Runs as SECURITY DEFINER so it bypasses RLS (needed when email confirmation
-- leaves the client without a session, so auth.uid() is NULL on the next request).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    user_id,
    first_name,
    last_name,
    email,
    role,
    status
  )
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'first_name'), ''), 'User'),
    coalesce(nullif(trim(new.raw_user_meta_data->>'last_name'), ''), ''),
    coalesce(new.email, ''),
    'client',
    'active'
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();
