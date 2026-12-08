-- Extend the existing portfolio schema for interactive project stories,
-- generated resume publishing, and a private contact enquiries workflow.

create table if not exists public.project_architectures (
  project_id uuid primary key references public.projects(id) on delete cascade,
  nodes jsonb not null default '[]'::jsonb check (jsonb_typeof(nodes) = 'array'),
  edges jsonb not null default '[]'::jsonb check (jsonb_typeof(edges) = 'array'),
  fallback_image_path text,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.project_walkthroughs (
  project_id uuid primary key references public.projects(id) on delete cascade,
  steps jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array'),
  animation_preset text not null default 'fade' check (animation_preset in ('fade','slide','scale')),
  is_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.resume_versions (
  id uuid primary key default gen_random_uuid(),
  headline text not null default '',
  summary text not null default '',
  section_order text[] not null default array['experience','education','skills','projects','certifications'],
  visible_sections text[] not null default array['experience','education','skills','projects'],
  custom_sections jsonb not null default '[]'::jsonb check (jsonb_typeof(custom_sections) = 'array'),
  download_source text not null default 'generated' check (download_source in ('generated','uploaded')),
  resume_file_path text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists resume_versions_one_published_idx on public.resume_versions(is_published) where is_published;

alter table public.contact_messages
  add column if not exists category text not null default 'Other' check (category in ('Job Opportunity','Freelance','Collaboration','Project Discussion','Other')),
  add column if not exists status text not null default 'New' check (status in ('New','Read','Replied','Archived','Spam')),
  add column if not exists internal_notes text not null default '';
update public.contact_messages set status = case when is_read then 'Read' else 'New' end where status = 'New';
create index if not exists contact_messages_status_category_recent_idx on public.contact_messages(status, category, created_at desc);
create index if not exists contact_messages_email_recent_idx on public.contact_messages(lower(email), created_at desc);

alter table public.project_architectures enable row level security;
alter table public.project_walkthroughs enable row level security;
alter table public.resume_versions enable row level security;

create policy "public reads published project architecture" on public.project_architectures
for select to anon, authenticated using (
  (is_published and exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'))
  or public.is_portfolio_admin()
);
create policy "admins manage project architecture" on public.project_architectures
for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "public reads enabled published walkthroughs" on public.project_walkthroughs
for select to anon, authenticated using (
  (is_enabled and exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'))
  or public.is_portfolio_admin()
);
create policy "admins manage project walkthroughs" on public.project_walkthroughs
for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "public reads published resume versions" on public.resume_versions
for select to anon, authenticated using (is_published or public.is_portfolio_admin());
create policy "admins manage resume versions" on public.resume_versions
for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create policy "admins manage contact messages" on public.contact_messages
for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

create or replace function public.publish_resume_version(p_version_id uuid)
returns text language plpgsql security invoker set search_path = public as $$
declare
  target public.resume_versions%rowtype;
  previous_file_path text;
begin
  if not public.is_portfolio_admin() then raise exception 'Administrator access required.' using errcode = '42501'; end if;
  select * into target from public.resume_versions where id = p_version_id and not is_published for update;
  if not found then raise exception 'Resume draft not found.' using errcode = '22023'; end if;
  if target.download_source = 'uploaded' and target.resume_file_path is null then
    raise exception 'Upload a PDF before publishing this resume.' using errcode = '22023';
  end if;
  select resume_file_path into previous_file_path from public.resume_versions where is_published for update;
  update public.resume_versions set is_published = false where is_published;
  update public.resume_versions set is_published = true, updated_at = now() where id = p_version_id;
  return previous_file_path;
end;
$$;
revoke all on function public.publish_resume_version(uuid) from public;
grant execute on function public.publish_resume_version(uuid) to authenticated;

grant select on public.project_architectures, public.project_walkthroughs, public.resume_versions to anon, authenticated;
grant select, insert, update, delete on public.project_architectures, public.project_walkthroughs, public.resume_versions to authenticated;
grant update, delete on public.contact_messages to authenticated;

drop function if exists public.submit_contact_message(text,text,text,text,text);
create or replace function public.submit_contact_message(
  p_name text, p_email text, p_subject text, p_message text,
  p_category text default 'Other', p_website text default ''
) returns boolean language plpgsql security definer set search_path = public as $$
declare normalized_email text := lower(trim(p_email));
begin
  if coalesce(trim(p_website), '') <> '' then return true; end if;
  if char_length(trim(p_name)) not between 2 and 100
     or char_length(normalized_email) not between 5 and 254
     or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or char_length(trim(p_subject)) not between 3 and 160
     or char_length(trim(p_message)) not between 10 and 5000
     or p_category not in ('Job Opportunity','Freelance','Collaboration','Project Discussion','Other') then
    raise exception 'Please check the form fields.' using errcode = '22023';
  end if;
  if (select count(*) from public.contact_messages where lower(email) = normalized_email and created_at > now() - interval '1 hour') >= 3
     or exists (select 1 from public.contact_messages where lower(email) = normalized_email and created_at > now() - interval '1 minute') then
    raise exception 'Please wait a little before sending another message.' using errcode = 'P0001';
  end if;
  insert into public.contact_messages(name,email,subject,message,category,status)
  values (trim(p_name),normalized_email,trim(p_subject),trim(p_message),p_category,'New');
  return true;
end;
$$;
revoke all on function public.submit_contact_message(text,text,text,text,text,text) from public;
grant execute on function public.submit_contact_message(text,text,text,text,text,text) to anon, authenticated;

create policy "public reads published architecture fallback images" on storage.objects
for select to anon, authenticated using (
  bucket_id = 'portfolio-media' and exists (
    select 1 from public.project_architectures a join public.projects p on p.id = a.project_id
    where a.fallback_image_path = name and a.is_published and p.status = 'published'
  )
);

drop policy if exists "public reads active resume file" on storage.objects;
create policy "public reads active resume file" on storage.objects for select to anon, authenticated using (
  bucket_id = 'portfolio-documents' and (
    name = (select value from public.site_settings where key = 'active_resume_path')
    or exists (select 1 from public.resume_versions r where r.resume_file_path = name and r.is_published and r.download_source = 'uploaded')
    or exists (select 1 from public.education e where e.certificate_path = name and e.is_published)
    or exists (select 1 from public.certifications c where c.file_path = name and c.is_published)
  )
);

insert into public.resume_versions(headline,summary,section_order,visible_sections,is_published)
select 'Data Scientist | AI Developer | Computer Vision',
  'Data Scientist and AI Developer with internship experience in machine learning, computer vision, and business intelligence. Builds practical software products and explores how intelligent systems can solve real problems.',
  array['experience','education','skills','projects','certifications'], array['experience','education','skills','projects'], true
where not exists (select 1 from public.resume_versions where is_published);
