create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_portfolio_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admin_users where user_id = auth.uid()); $$;
revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to anon, authenticated;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Monish Tembhurne',
  headline text not null default 'Data Scientist | AI Developer | Computer Vision',
  summary text not null default '',
  about text not null default '',
  location text,
  email text,
  linkedin_url text,
  github_url text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'Software',
  short_description text not null default '',
  overview text,
  problem_statement text,
  objectives text[] not null default '{}',
  solution text,
  features text[] not null default '{}',
  architecture text,
  implementation_details text,
  challenges text,
  results text,
  cover_path text,
  github_url text,
  live_demo_url text,
  video_url text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_public_order_idx on public.projects(status, sort_order, updated_at desc);
create index if not exists projects_category_idx on public.projects(category);

create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_path text not null,
  caption text,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists project_media_order_idx on public.project_media(project_id, sort_order);

create table if not exists public.project_technologies (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  technology text not null,
  sort_order integer not null default 0,
  unique(project_id, technology)
);
create index if not exists project_technologies_name_idx on public.project_technologies(technology);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(category, name)
);

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  position text not null,
  employment_type text,
  start_date date,
  end_date date,
  description text,
  responsibilities text[] not null default '{}',
  technologies text[] not null default '{}',
  achievements text[] not null default '{}',
  logo_path text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text not null,
  specialization text,
  start_year integer,
  passing_year integer,
  grade text,
  description text,
  certificate_path text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  issuer text,
  issue_date date,
  credential_url text,
  file_path text,
  description text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  url text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists social_links_label_unique_idx on public.social_links(lower(label));

create table if not exists public.site_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) between 5 and 254),
  subject text not null check (char_length(subject) between 3 and 160),
  message text not null check (char_length(message) between 10 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_recent_idx on public.contact_messages(created_at desc);

do $$
declare t text;
begin
  foreach t in array array['profiles','projects','project_media','skills','experience','education','certifications','social_links'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end;
$$;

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

create policy "admins can read own admin role" on public.admin_users for select to authenticated using (user_id = auth.uid());
create policy "admins manage admin roles" on public.admin_users for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads visible profile" on public.profiles for select to anon, authenticated using (is_public or public.is_portfolio_admin());
create policy "admins manage profile" on public.profiles for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads published projects" on public.projects for select to anon, authenticated using (status = 'published' or public.is_portfolio_admin());
create policy "admins manage projects" on public.projects for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads published project media" on public.project_media for select to anon, authenticated using (public.is_portfolio_admin() or exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'));
create policy "admins manage project media" on public.project_media for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads technologies for published projects" on public.project_technologies for select to anon, authenticated using (public.is_portfolio_admin() or exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'));
create policy "admins manage project technologies" on public.project_technologies for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads visible skills" on public.skills for select to anon, authenticated using (is_visible or public.is_portfolio_admin());
create policy "admins manage skills" on public.skills for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads published experience" on public.experience for select to anon, authenticated using (is_published or public.is_portfolio_admin());
create policy "admins manage experience" on public.experience for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads published education" on public.education for select to anon, authenticated using (is_published or public.is_portfolio_admin());
create policy "admins manage education" on public.education for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads published certifications" on public.certifications for select to anon, authenticated using (is_published or public.is_portfolio_admin());
create policy "admins manage certifications" on public.certifications for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads visible social links" on public.social_links for select to anon, authenticated using (is_visible or public.is_portfolio_admin());
create policy "admins manage social links" on public.social_links for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "public reads public settings" on public.site_settings for select to anon, authenticated using (key in ('active_resume_path', 'site_title', 'site_description') or public.is_portfolio_admin());
create policy "admins manage settings" on public.site_settings for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admins read contact messages" on public.contact_messages for select to authenticated using (public.is_portfolio_admin());
create policy "admins update contact messages" on public.contact_messages for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admins delete contact messages" on public.contact_messages for delete to authenticated using (public.is_portfolio_admin());

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.projects, public.project_media, public.project_technologies, public.skills, public.experience, public.education, public.certifications, public.social_links, public.site_settings to anon, authenticated;
grant select on public.admin_users to authenticated;
grant select, insert, update, delete on public.profiles, public.projects, public.project_media, public.project_technologies, public.skills, public.experience, public.education, public.certifications, public.social_links, public.site_settings, public.contact_messages, public.admin_users to authenticated;

create or replace function public.submit_contact_message(p_name text, p_email text, p_subject text, p_message text, p_website text default '')
returns boolean language plpgsql security definer set search_path = public as $$
declare normalized_email text := lower(trim(p_email));
begin
  if coalesce(trim(p_website), '') <> '' then return true; end if;
  if char_length(trim(p_name)) not between 2 and 100
     or char_length(normalized_email) not between 5 and 254
     or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or char_length(trim(p_subject)) not between 3 and 160
     or char_length(trim(p_message)) not between 10 and 5000 then
    raise exception 'Please check the form fields.' using errcode = '22023';
  end if;
  if (select count(*) from public.contact_messages where email = normalized_email and created_at > now() - interval '1 hour') >= 3
     or exists (select 1 from public.contact_messages where email = normalized_email and created_at > now() - interval '1 minute') then
    raise exception 'Please wait a little before sending another message.' using errcode = 'P0001';
  end if;
  insert into public.contact_messages(name, email, subject, message)
  values (trim(p_name), normalized_email, trim(p_subject), trim(p_message));
  return true;
end;
$$;
revoke all on function public.submit_contact_message(text,text,text,text,text) from public;
grant execute on function public.submit_contact_message(text,text,text,text,text) to anon, authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media','portfolio-media',false,8388608,array['image/jpeg','image/png','image/webp']), ('portfolio-documents','portfolio-documents',false,10485760,array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "public reads published project media files" on storage.objects for select to anon, authenticated using (
  bucket_id = 'portfolio-media' and (
    exists (select 1 from public.project_media m join public.projects p on p.id = m.project_id where m.storage_path = name and p.status = 'published')
    or exists (select 1 from public.experience e where e.logo_path = name and e.is_published)
  )
);
create policy "public reads active resume file" on storage.objects for select to anon, authenticated using (
  bucket_id = 'portfolio-documents' and (
    name = (select value from public.site_settings where key = 'active_resume_path')
    or exists (select 1 from public.education e where e.certificate_path = name and e.is_published)
    or exists (select 1 from public.certifications c where c.file_path = name and c.is_published)
  )
);
create policy "admins read all portfolio files" on storage.objects for select to authenticated using (bucket_id in ('portfolio-media','portfolio-documents') and public.is_portfolio_admin());
create policy "admins upload portfolio media" on storage.objects for insert to authenticated with check (bucket_id in ('portfolio-media','portfolio-documents') and public.is_portfolio_admin());
create policy "admins update portfolio media" on storage.objects for update to authenticated using (bucket_id in ('portfolio-media','portfolio-documents') and public.is_portfolio_admin()) with check (bucket_id in ('portfolio-media','portfolio-documents') and public.is_portfolio_admin());
create policy "admins delete portfolio media" on storage.objects for delete to authenticated using (bucket_id in ('portfolio-media','portfolio-documents') and public.is_portfolio_admin());

insert into public.profiles(name, headline, summary, about, location, email, linkedin_url)
select 'Monish Tembhurne', 'Data Scientist | AI Developer | Computer Vision',
  'Data Scientist and AI Developer with internship experience in machine learning, computer vision, and business intelligence. Built regression models tracked with MLflow, a CPU-optimized real-time face recognition system, and Power BI dashboards using Python, SQL, and OpenCV. Also developed Dash POS, an offline retail point-of-sale and inventory app.',
  'I work across machine learning, computer vision, analytics and software development. My recent experience includes CPU-optimized face recognition, regression experiments tracked with MLflow, Power BI dashboards, and an offline-first point-of-sale application.',
  'Pune, India', 'official.monishtembhurne@gmail.com', 'https://www.linkedin.com/in/monish-tembhurne/'
where not exists (select 1 from public.profiles);

insert into public.social_links(label, url, sort_order) values
  ('LinkedIn', 'https://www.linkedin.com/in/monish-tembhurne/', 1)
on conflict do nothing;

insert into public.experience(company, position, employment_type, start_date, end_date, description, responsibilities, technologies, sort_order)
select 'FPT University, Vietnam', 'AI Developer Intern', 'Internship', '2025-12-01', '2026-01-31',
  'Built real-time face recognition and lightweight computer vision pipelines.',
  array['Built a real-time face recognition system in Python and OpenCV, optimized for CPU deployment.', 'Developed lightweight computer vision pipelines for detection and recognition tasks.'],
  array['Python','OpenCV','Computer Vision'], 1
where not exists (select 1 from public.experience where company = 'FPT University, Vietnam');

insert into public.experience(company, position, employment_type, start_date, end_date, description, responsibilities, technologies, sort_order)
select 'Labmentix Private Limited, Pune, India', 'Data Science with AI Intern', 'Internship', '2025-08-01', '2026-01-31',
  'Worked on analytics dashboards, regression models, and experiment tracking.',
  array['Built an interactive Power BI dashboard with DAX measures from raw, unstructured data.', 'Trained and compared Linear Regression, Random Forest, and Gradient Boosting regression models using RMSE, MAE, and R².', 'Tracked machine learning experiments with MLflow for reproducibility and model comparison.'],
  array['Power BI','DAX','Scikit-learn','MLflow'], 2
where not exists (select 1 from public.experience where company = 'Labmentix Private Limited, Pune, India');

insert into public.education(institution, degree, specialization, passing_year, description, sort_order)
select 'D Y Patil International University, Pune', 'B.Tech in Computer Science', 'Data Science', 2025,
  'Bachelor of Technology in Computer Science and Engineering (Data Science).', 1
where not exists (select 1 from public.education where institution = 'D Y Patil International University, Pune');

insert into public.skills(category, name, sort_order)
select src.category, src.name, src.sort_order from (values
  ('Programming','Python',1),('Programming','SQL',2),
  ('Machine Learning','Scikit-learn',1),('Machine Learning','Linear Regression',2),('Machine Learning','Random Forest',3),('Machine Learning','Gradient Boosting',4),('Machine Learning','MLflow',5),('Machine Learning','Model Evaluation',6),
  ('Computer Vision','OpenCV',1),('Computer Vision','Face Recognition',2),('Computer Vision','Real-Time Detection',3),
  ('Data Analytics','Power BI',1),('Data Analytics','DAX',2),('Data Analytics','Exploratory Data Analysis',3),('Data Analytics','Data Modeling',4),('Data Analytics','Data Visualization',5),
  ('Software Development','Flutter',1),('Software Development','Dart',2),('Software Development','SQLite',3),('Software Development','Riverpod',4),('Software Development','Git',5),('Software Development','GitHub Actions',6),
  ('Engineering','CI/CD',1),('Engineering','Automated Testing',2),('Engineering','Static Analysis',3)
) as src(category,name,sort_order)
where not exists (select 1 from public.skills where skills.category = src.category and skills.name = src.name);

insert into public.projects(slug,title,category,short_description,overview,features,status,featured,sort_order)
select 'dashe-pos','Dash POS','Software Product','An offline retail point-of-sale and inventory application built for small retail and kirana stores.',
  'A Windows desktop point-of-sale and inventory application built with Flutter, SQLite and Riverpod. The CV describes billing, barcode scanner support, sales reporting, offline licensing, multilingual support, release automation, and an automated test suite. Licensing and test-count claims should be verified against the source repository before publication.',
  array['Billing and checkout','Barcode scanner support','Product search and inventory','Sales dashboard and CSV export','Offline licensing','Four-language interface','Release workflow and installer'], 'draft', false, 1
where not exists (select 1 from public.projects where slug = 'dashe-pos');

insert into public.projects(slug,title,category,short_description,overview,features,status,sort_order)
select 'face-recognition','Face Recognition Attendance System','Computer Vision','A face recognition system supporting identity verification and employee attendance workflows.',
  'A draft project record for the face recognition work described in the project brief. Add implementation details, screenshots, and verified results before publishing.',
  array['Face detection','Face recognition','Embedding generation','Identity matching','Employee attendance','Check-in and check-out','CPU-oriented execution','Privacy considerations'], 'draft',2
where not exists (select 1 from public.projects where slug = 'face-recognition');

insert into public.projects(slug,title,category,short_description,overview,features,status,sort_order)
select 'machine-learning','Machine Learning and Regression','Machine Learning','Regression model experiments with MLflow experiment tracking.',
  'Regression experiments described in the CV. Add the dataset, comparison details, and verified evaluation values before publishing.',
  array['Linear Regression','Random Forest','Gradient Boosting','Data preprocessing','Model evaluation','MLflow experiment tracking'], 'draft',3
where not exists (select 1 from public.projects where slug = 'machine-learning');

insert into public.projects(slug,title,category,short_description,overview,features,status,sort_order)
select 'power-bi-analytics','Power BI Analytics','Data Analytics','Interactive data dashboards and visual analysis built with Power BI and DAX.',
  'A draft record for analytics dashboard work described in the CV. Add actual dashboard screenshots and business context before publishing.',
  array['Power BI dashboards','DAX measures','Data visualization','Interactive reports'], 'draft',4
where not exists (select 1 from public.projects where slug = 'power-bi-analytics');

insert into public.project_technologies(project_id,technology,sort_order)
select p.id, src.technology, src.sort_order from public.projects p join (values
  ('dashe-pos','Flutter',1),('dashe-pos','Dart',2),('dashe-pos','SQLite',3),('dashe-pos','Riverpod',4),('dashe-pos','GitHub Actions',5),
  ('face-recognition','Python',1),('face-recognition','OpenCV',2),('face-recognition','RetinaFace',3),('face-recognition','ArcFace',4),('face-recognition','FastAPI',5),('face-recognition','Streamlit',6),('face-recognition','Supabase',7),('face-recognition','PostgreSQL',8),('face-recognition','pgvector',9),
  ('machine-learning','Python',1),('machine-learning','Scikit-learn',2),('machine-learning','MLflow',3),
  ('power-bi-analytics','Power BI',1),('power-bi-analytics','DAX',2)
) as src(slug,technology,sort_order) on p.slug = src.slug
where not exists (select 1 from public.project_technologies pt where pt.project_id = p.id and pt.technology = src.technology);

insert into public.site_settings(key,value) values
  ('active_resume_path', null),('site_title','Monish Tembhurne — Data Scientist & AI Developer')
on conflict (key) do nothing;
