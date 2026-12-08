-- Standalone idempotent seed data for MonishPortflio.
-- Note: Existing migrations 202612070001 and 202612070002 are immutable and already insert
-- initial records on first setup; this file can be run safely with `supabase db reset` or psql
-- without duplicating records.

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

insert into public.resume_versions(headline,summary,section_order,visible_sections,is_published)
select 'Data Scientist | AI Developer | Computer Vision',
  'Data Scientist and AI Developer with internship experience in machine learning, computer vision, and business intelligence. Builds practical software products and explores how intelligent systems can solve real problems.',
  array['experience','education','skills','projects','certifications'], array['experience','education','skills','projects'], true
where not exists (select 1 from public.resume_versions where is_published);

