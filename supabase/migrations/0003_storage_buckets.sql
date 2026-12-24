-- 0003_storage_buckets.sql
-- Private storage buckets for uploaded resumes and exported documents

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resumes',
  'resumes',
  false,
  5242880,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'generated-docs',
  'generated-docs',
  false,
  5242880,
  array['text/plain', 'text/markdown', 'application/pdf']
)
on conflict (id) do nothing;

-- Storage RLS: files must live under <auth.uid()>/...
create policy "Users can read own resume files"
  on storage.objects for select
  using (
    bucket_id = 'resumes'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can upload own resume files"
  on storage.objects for insert
  with check (
    bucket_id = 'resumes'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can update own resume files"
  on storage.objects for update
  using (
    bucket_id = 'resumes'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete own resume files"
  on storage.objects for delete
  using (
    bucket_id = 'resumes'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can manage own generated docs"
  on storage.objects for all
  using (
    bucket_id = 'generated-docs'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'generated-docs'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
