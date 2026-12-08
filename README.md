# Monish Tembhurne - Portfolio

A personal developer portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Lucide React and Supabase. Project drafts start unpublished. The portfolio reads only published project records on public routes.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

```bash
npm run lint
npm test
npx tsc --noEmit
npm run build
npm run start
```

The public portfolio works without Supabase credentials using the included CV-backed local content. The admin CMS and contact inbox require a Supabase project.

## Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` using the values for your project and deployment.
4. In the Supabase SQL Editor, run [`supabase/migrations/202612070001_portfolio.sql`](supabase/migrations/202612070001_portfolio.sql), then [`supabase/migrations/202612070002_additional_portfolio_features.sql`](supabase/migrations/202612070002_additional_portfolio_features.sql), once each and in that order. These create the tables, indexes, RLS policies, private storage buckets, contact submission RPC, profile and draft project records, architecture and walkthrough storage, resume versions, and private inbox fields.
5. In Supabase Authentication, turn off public sign-up and create your own email/password user from the dashboard.
6. Copy that user's UUID from Authentication > Users. In the SQL Editor, grant it administrator access:

   ```sql
   insert into public.admin_users (user_id)
   values ('PASTE-YOUR-AUTH-USER-UUID-HERE');
   ```

7. Start the application and open `/admin/login`.

Only the public Supabase URL and anon/publishable key belong in `.env.local`. Do not add a service-role key to the frontend or Vercel environment. RLS controls database access; storage uploads, admin writes and route handlers also check the signed-in administrator.

The migration inserts four draft projects and CV-based experience, skills and education. Projects remain private until their status is changed to Published from the CMS. Dash POS licensing and automated-test claims are explicitly marked for verification in its draft overview.

## Admin CMS

The private dashboard at `/admin` includes:

- Project CRUD, draft/publish controls, featured status, ordering, Markdown editing and an administrator-only preview.
- Structured architecture maps and verified walkthrough steps per project. Diagrams publish with their project; walkthrough media must be uploaded to that project's gallery first.
- JPG, PNG and WebP image uploads. The browser resizes and converts images to WebP before upload; images can be ordered, captioned, assigned alt text, deleted and selected as cover art.
- YouTube, YouTube unlisted and Vimeo URL validation and responsive embeds. Arbitrary embed HTML is not accepted.
- Profile/About, skills, experience, education, certifications, social links, resume versions, contact enquiries and site metadata editing.
- A generated, print-friendly resume at `/resume`, populated from published profile data. Save it as PDF from the browser print dialog, or privately upload a PDF to a draft and publish it with that resume version. `/resume/download` serves the published source.
- Contact enquiries saved to an administrator-only inbox with searchable filters, statuses, private notes, email reply links, pagination and CSV export. Validation, a hidden honeypot and database-side per-email rate limits reduce spam.

`npm test` runs the contact-field and architecture/walkthrough validation tests. Authenticated Supabase workflows and Row Level Security policies require a configured Supabase project to exercise end to end.

The migrations make both Storage buckets private. Public project images are served through a route that checks the published project record; draft images require an administrator session. Resume and credential files are served only when active/published, or to an administrator.

## Project structure

- `src/app/` - public pages, admin routes, server actions, metadata and API routes
- `src/components/` - navigation, animated sections, forms, project gallery and editors
- `src/lib/` - content access, authorization, Supabase clients and URL validation
- `supabase/migrations/` - database schema, seed records, RLS, storage and RPC setup
- `.env.example` - environment variable names and placeholders

## Deployment

1. Push the repository to GitHub.
2. Import it into Vercel.
3. Add the same three variables from `.env.local` to Vercel. Set `NEXT_PUBLIC_SITE_URL` to the deployed site origin.
4. Deploy. Apply both Supabase migrations separately and in order in the Supabase SQL Editor; Vercel does not run database changes automatically.
5. Use `/admin/login` to manage content. Add a resume, real project screenshots and demonstration URLs before publishing projects.

No paid APIs or media services are required. Current free-tier quotas can change; check provider terms before deployment:

- Supabase Free currently includes 500 MB database storage, 1 GB file storage and 10 GB monthly bandwidth (5 GB cached plus 5 GB uncached). Free projects may pause after about a week of low activity. Review [Supabase pricing](https://supabase.com/pricing), [bandwidth limits](https://supabase.com/docs/guides/storage/serving/bandwidth) and [project pausing](https://supabase.com/docs/guides/platform/free-project-pausing).
- Vercel Hobby is limited to personal, non-commercial use. Check the [Hobby plan terms](https://vercel.com/docs/plans/hobby) if the site is used to support commercial freelance activity. Vercel's plan and usage limits may change.

## Known setup dependency

This workspace does not contain Supabase credentials. The CMS routes are implemented but cannot authenticate, save database records, or upload media until you create a Supabase project, apply the migration, and add the environment variables above. The public site uses the checked-in fallback content until then.
