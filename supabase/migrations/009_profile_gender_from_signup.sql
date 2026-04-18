-- Persist gender from auth.users.raw_user_meta_data into profiles on signup.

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
    gender,
    role,
    status
  )
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'first_name'), ''), 'User'),
    coalesce(nullif(trim(new.raw_user_meta_data->>'last_name'), ''), ''),
    coalesce(new.email, ''),
    nullif(lower(trim(new.raw_user_meta_data->>'gender')), ''),
    'client',
    'active'
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;
