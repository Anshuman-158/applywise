-- 0004_resume_default_integrity.sql
-- Keep at most one default resume per user, including concurrent requests.

with ranked_defaults as (
  select id,
         row_number() over (
           partition by user_id
           order by updated_at desc, created_at desc, id desc
         ) as position
  from public.resumes
  where is_default = true
)
update public.resumes as resumes
set is_default = false
from ranked_defaults
where resumes.id = ranked_defaults.id
  and ranked_defaults.position > 1;

create unique index if not exists uq_resumes_one_default_per_user
  on public.resumes(user_id)
  where is_default = true;

create or replace function public.ensure_single_default_resume()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.is_default = true then
    update public.resumes
    set is_default = false
    where user_id = new.user_id
      and id <> new.id
      and is_default = true;
  end if;
  return new;
end;
$$;

drop trigger if exists on_resume_default_changed on public.resumes;
create trigger on_resume_default_changed
  before insert or update of is_default on public.resumes
  for each row
  when (new.is_default = true)
  execute function public.ensure_single_default_resume();

-- Promote the most recently updated remaining resume when the default is deleted.
create or replace function public.promote_default_resume_after_delete()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if old.is_default = true then
    update public.resumes
    set is_default = true
    where id = (
      select id
      from public.resumes
      where user_id = old.user_id
      order by updated_at desc, created_at desc, id desc
      limit 1
    );
  end if;
  return old;
end;
$$;

drop trigger if exists on_resume_default_deleted on public.resumes;
create trigger on_resume_default_deleted
  after delete on public.resumes
  for each row
  execute function public.promote_default_resume_after_delete();
