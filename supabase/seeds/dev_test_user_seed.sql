-- Dev seed for one specific test user only.
-- This script inserts demo records into:
--   - public.documents
--   - public.checkups
--
-- Safety rules:
-- 1) Uses ONLY the user найденного по email below.
-- 2) If user not found -> inserts nothing.
-- 3) Idempotent: re-run will not create duplicates.
-- 4) All seed rows are tagged with "[DEV_SEED]" for safe cleanup.

begin;

-- 1) Set your test user email here before running.
-- Example: 'test.client@formula-health.dev'
with target_user as (
  select id as user_id
  from auth.users
  where email = 'REPLACE_WITH_TEST_USER_EMAIL'
  limit 1
),
insert_documents as (
  insert into public.documents (
    client_id,
    title,
    category,
    description,
    file_url,
    file_path,
    file_type,
    document_date
  )
  select
    tu.user_id,
    d.title,
    d.category,
    d.description,
    d.file_url,
    d.file_path,
    d.file_type,
    d.document_date
  from target_user tu
  cross join (
    values
      (
        '[DEV_SEED] Blood Panel Report',
        'Laboratory',
        '[DEV_SEED] Initial blood panel for UI testing.',
        'https://example.com/dev-seed/blood-panel.pdf',
        'dev-seed/blood-panel.pdf',
        'pdf',
        current_date - interval '7 days'
      ),
      (
        '[DEV_SEED] Thyroid Ultrasound Summary',
        'Imaging',
        '[DEV_SEED] Imaging summary for dashboard card preview.',
        'https://example.com/dev-seed/thyroid-ultrasound.pdf',
        'dev-seed/thyroid-ultrasound.pdf',
        'pdf',
        current_date - interval '2 days'
      )
  ) as d(title, category, description, file_url, file_path, file_type, document_date)
  where not exists (
    select 1
    from public.documents existing
    where existing.client_id = tu.user_id
      and existing.title = d.title
  )
),
insert_checkups as (
  insert into public.checkups (
    client_id,
    title,
    status,
    description,
    event_date
  )
  select
    tu.user_id,
    c.title,
    c.status,
    c.description,
    c.event_date
  from target_user tu
  cross join (
    values
      (
        '[DEV_SEED] Initial Consultation',
        'completed',
        '[DEV_SEED] First consultation completed successfully.',
        current_date - interval '10 days'
      ),
      (
        '[DEV_SEED] Follow-up Review',
        'in_progress',
        '[DEV_SEED] Follow-up in progress for treatment adjustments.',
        current_date + interval '5 days'
      )
  ) as c(title, status, description, event_date)
  where not exists (
    select 1
    from public.checkups existing
    where existing.client_id = tu.user_id
      and existing.title = c.title
  )
)
select 1;

commit;

-- ------------------------------------------------------------
-- Cleanup (run manually when you want to remove seed data):
-- ------------------------------------------------------------
-- begin;
-- with target_user as (
--   select id as user_id
--   from auth.users
--   where email = 'REPLACE_WITH_TEST_USER_EMAIL'
--   limit 1
-- )
-- delete from public.documents d
-- using target_user tu
-- where d.client_id = tu.user_id
--   and d.title like '[DEV_SEED]%';
--
-- with target_user as (
--   select id as user_id
--   from auth.users
--   where email = 'REPLACE_WITH_TEST_USER_EMAIL'
--   limit 1
-- )
-- delete from public.checkups c
-- using target_user tu
-- where c.client_id = tu.user_id
--   and c.title like '[DEV_SEED]%';
-- commit;
