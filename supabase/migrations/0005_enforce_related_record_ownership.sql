-- 0005_enforce_related_record_ownership.sql
-- Prevent authenticated users from linking their own rows to another user's jobs or resumes.

drop policy if exists "Users can insert own applications" on public.applications;
create policy "Users can insert own applications"
  on public.applications for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.jobs
      where jobs.id = applications.job_id
        and jobs.user_id = auth.uid()
    )
    and (
      resume_id is null
      or exists (
        select 1 from public.resumes
        where resumes.id = applications.resume_id
          and resumes.user_id = auth.uid()
      )
    )
  );

drop policy if exists "Users can update own applications" on public.applications;
create policy "Users can update own applications"
  on public.applications for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.jobs
      where jobs.id = applications.job_id
        and jobs.user_id = auth.uid()
    )
    and (
      resume_id is null
      or exists (
        select 1 from public.resumes
        where resumes.id = applications.resume_id
          and resumes.user_id = auth.uid()
      )
    )
  );

drop policy if exists "Users can insert own chat messages" on public.chat_messages;
create policy "Users can insert own chat messages"
  on public.chat_messages for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.jobs
      where jobs.id = chat_messages.job_id
        and jobs.user_id = auth.uid()
    )
    and (
      resume_id is null
      or exists (
        select 1 from public.resumes
        where resumes.id = chat_messages.resume_id
          and resumes.user_id = auth.uid()
      )
    )
  );
