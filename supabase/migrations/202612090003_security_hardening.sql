-- Phase 1 security hardening: strict RLS, soft-delete visibility, private document storage,
-- server-side IP/fingerprint rate limiting, and storage extension checks.

-- Ensure RLS is explicitly enabled on every public table.
alter table public.admin_users enable row level security;
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_media enable row level security;
alter table public.project_technologies enable row level security;
alter table public.skills enable row level security;
alter table public.experience enable row level security;
alter table public.education enable row level security;
alter table public.certifications enable row level security;
alter table public.social_links enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.project_architectures enable row level security;
alter table public.project_walkthroughs enable row level security;
alter table public.resume_versions enable row level security;

-- Support soft-delete for projects while keeping soft-deleted items hidden from public reads.
alter table public.projects
  add column if not exists deleted_at timestamptz;

create index if not exists projects_active_public_idx
  on public.projects(status, sort_order, updated_at desc)
  where deleted_at is null;

drop policy if exists "public reads published projects" on public.projects;
create policy "public reads published projects" on public.projects
for select to anon, authenticated using (
  (status = 'published' and deleted_at is null)
  or public.is_portfolio_admin()
);

drop policy if exists "public reads published project media" on public.project_media;
create policy "public reads published project media" on public.project_media
for select to anon, authenticated using (
  public.is_portfolio_admin()
  or exists (
    select 1 from public.projects p
    where p.id = project_id and p.status = 'published' and p.deleted_at is null
  )
);

drop policy if exists "public reads technologies for published projects" on public.project_technologies;
create policy "public reads technologies for published projects" on public.project_technologies
for select to anon, authenticated using (
  public.is_portfolio_admin()
  or exists (
    select 1 from public.projects p
    where p.id = project_id and p.status = 'published' and p.deleted_at is null
  )
);

drop policy if exists "public reads published project architecture" on public.project_architectures;
create policy "public reads published project architecture" on public.project_architectures
for select to anon, authenticated using (
  (
    is_published
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'published' and p.deleted_at is null
    )
  )
  or public.is_portfolio_admin()
);

drop policy if exists "public reads enabled published walkthroughs" on public.project_walkthroughs;
create policy "public reads enabled published walkthroughs" on public.project_walkthroughs
for select to anon, authenticated using (
  (
    is_enabled
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'published' and p.deleted_at is null
    )
  )
  or public.is_portfolio_admin()
);

-- Lock down resume_versions so anonymous callers cannot query the table or read resume_file_path directly.
drop policy if exists "public reads published resume versions" on public.resume_versions;
revoke select on public.resume_versions from anon;

create policy "admins read resume versions" on public.resume_versions
for select to authenticated using (public.is_portfolio_admin());

-- Expose only safe, published resume presentation fields (never drafts or storage paths) to public pages.
create or replace function public.get_published_resume()
returns table (
  headline text,
  summary text,
  section_order text[],
  visible_sections text[],
  custom_sections jsonb,
  download_source text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.headline,
    r.summary,
    r.section_order,
    r.visible_sections,
    r.custom_sections,
    r.download_source
  from public.resume_versions r
  where r.is_published = true
  limit 1;
$$;
revoke all on function public.get_published_resume() from public;
grant execute on function public.get_published_resume() to anon, authenticated;

-- Ensure contact_messages cannot be accessed by anon and add hashed IP/fingerprint rate limiting.
revoke all on public.contact_messages from anon, public;
revoke all on public.admin_users from anon, public;

alter table public.contact_messages
  add column if not exists ip_hash text check (ip_hash is null or ip_hash ~ '^[a-f0-9]{64}$');

create index if not exists contact_messages_ip_hash_recent_idx
  on public.contact_messages(ip_hash, created_at desc)
  where ip_hash is not null;

drop function if exists public.submit_contact_message(text,text,text,text,text,text);
create or replace function public.submit_contact_message(
  p_name text,
  p_email text,
  p_subject text,
  p_message text,
  p_category text default 'Other',
  p_website text default '',
  p_ip_hash text default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized_email text := lower(trim(p_email));
  clean_ip_hash text := nullif(lower(trim(coalesce(p_ip_hash, ''))), '');
begin
  -- Silently accept honeypot triggers to avoid tipping off bots.
  if coalesce(trim(p_website), '') <> '' then
    return true;
  end if;

  if char_length(trim(p_name)) not between 2 and 100
     or char_length(normalized_email) not between 5 and 254
     or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or char_length(trim(p_subject)) not between 3 and 160
     or char_length(trim(p_message)) not between 10 and 5000
     or p_category not in ('Job Opportunity','Freelance','Collaboration','Project Discussion','Other')
     or (clean_ip_hash is not null and clean_ip_hash !~ '^[a-f0-9]{64}$') then
    raise exception 'Please check the form fields.' using errcode = '22023';
  end if;

  if (select count(*) from public.contact_messages where lower(email) = normalized_email and created_at > now() - interval '1 hour') >= 3
     or exists (select 1 from public.contact_messages where lower(email) = normalized_email and created_at > now() - interval '1 minute') then
    raise exception 'Please wait a little before sending another message.' using errcode = 'P0001';
  end if;

  if clean_ip_hash is not null and (
    (select count(*) from public.contact_messages where ip_hash = clean_ip_hash and created_at > now() - interval '1 hour') >= 5
    or exists (select 1 from public.contact_messages where ip_hash = clean_ip_hash and created_at > now() - interval '30 seconds')
  ) then
    raise exception 'Please wait a little before sending another message.' using errcode = 'P0001';
  end if;

  insert into public.contact_messages(name, email, subject, message, category, status, ip_hash)
  values (trim(p_name), normalized_email, trim(p_subject), trim(p_message), p_category, 'New', clean_ip_hash);
  return true;
end;
$$;
revoke all on function public.submit_contact_message(text,text,text,text,text,text,text) from public;
grant execute on function public.submit_contact_message(text,text,text,text,text,text,text) to anon, authenticated;

-- Harden storage policies:
-- 1. Keep portfolio-documents strictly private to admins; public downloads use server-side auth checks + signed URLs.
-- 2. Exclude soft-deleted projects from public portfolio-media reads.
-- 3. Enforce file extensions at the storage policy level on upload/update.
drop policy if exists "public reads active resume file" on storage.objects;

drop policy if exists "public reads published project media files" on storage.objects;
create policy "public reads published project media files" on storage.objects
for select to anon, authenticated using (
  bucket_id = 'portfolio-media' and (
    exists (
      select 1 from public.project_media m
      join public.projects p on p.id = m.project_id
      where m.storage_path = name and p.status = 'published' and p.deleted_at is null
    )
    or exists (
      select 1 from public.experience e
      where e.logo_path = name and e.is_published
    )
  )
);

drop policy if exists "public reads published architecture fallback images" on storage.objects;
create policy "public reads published architecture fallback images" on storage.objects
for select to anon, authenticated using (
  bucket_id = 'portfolio-media' and exists (
    select 1 from public.project_architectures a
    join public.projects p on p.id = a.project_id
    where a.fallback_image_path = name and a.is_published and p.status = 'published' and p.deleted_at is null
  )
);

drop policy if exists "admins upload portfolio media" on storage.objects;
create policy "admins upload portfolio media" on storage.objects
for insert to authenticated with check (
  public.is_portfolio_admin() and (
    (bucket_id = 'portfolio-media' and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp'))
    or (bucket_id = 'portfolio-documents' and lower(storage.extension(name)) = 'pdf')
  )
);

drop policy if exists "admins update portfolio media" on storage.objects;
create policy "admins update portfolio media" on storage.objects
for update to authenticated using (
  bucket_id in ('portfolio-media','portfolio-documents') and public.is_portfolio_admin()
) with check (
  public.is_portfolio_admin() and (
    (bucket_id = 'portfolio-media' and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp'))
    or (bucket_id = 'portfolio-documents' and lower(storage.extension(name)) = 'pdf')
  )
);

