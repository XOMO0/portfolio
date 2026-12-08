# Monish Tembhurne — Portfolio & CMS

A developer portfolio and administrative CMS built with Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Lucide React, and Supabase (PostgreSQL + Row Level Security + private Storage).

The public site falls back cleanly to CV-backed local data in `src/lib/content.ts` when Supabase environment variables are not configured.

## Features

- **Design & Motion System**: Dark-first palette with system-aware light/dark toggle, `Space Grotesk` + `Plus Jakarta Sans` + `JetBrains Mono` typography via `next/font/google`, centralized Lucide icon mapping (`src/lib/tech-icons.tsx`), reusable UI kit (`src/components/ui/`), and a shared Framer Motion library (`src/lib/motion.ts`) respecting `prefers-reduced-motion`.
- **Public Portfolio**: Masked hero headline with rotating roles, tech marquee, ISR-cached project explorer with URL-synced filters (`?q=&category=&tech=`), case study pages (`Problem / Approach / Architecture / Result`) with keyboard/swipe lightbox gallery, interactive SVG architecture maps, step-by-step walkthroughs, YouTube/Vimeo allow-listed embeds, animated experience timeline, skills bento grid, printable/downloadable `/resume`, and a rate-limited contact form.
- **Security Hardening**:
  - RLS enabled on all 15 tables; drafts, `contact_messages`, and `resume_versions` are inaccessible to anonymous callers; only rows in `admin_users` can write.
  - Private storage buckets (`portfolio-media`, `portfolio-documents`) served via server-side authorization checks and 60-second signed URLs on `/credentials/[...path]` and `/resume/download`.
  - Server-side magic-byte, MIME, extension, and size validation plus lossless EXIF/XMP/metadata stripping for JPEG, PNG, and WebP uploads (`src/lib/upload-validation.ts`).
  - Contact form server-side length caps, honeypot, and hashed IP/fingerprint + per-email rate limiting.
  - Raw HTML disabled (`skipHtml`) and unsafe URL schemes (`javascript:`, `data:`, `vbscript:`) blocked in Markdown rendering; CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and `Permissions-Policy` headers configured in `next.config.ts`.
- **Admin CMS (`/admin`)**: Dashboard with unread message & draft counts, autosave + unsaved-changes guard + split Markdown preview in project editor, drag-and-drop & bulk caption media manager, soft-delete/restore for projects, and inbox status tabs with keyboard shortcuts (`j`/`k`/`r`) and CSV export.

## Quick Start

Requirements: **Node.js 20.9+** and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Without `.env.local`, the public portfolio runs using local fallback content.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run TypeScript typecheck |
| `npm test` | Run Node.js test suite via `tsx` (`tests/*.test.ts`) |

## Supabase Setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` (required, public)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (required, public)
   - `NEXT_PUBLIC_SITE_URL` (required in production, public)
   - `SUPABASE_SERVICE_ROLE_KEY` (required for signed URLs on private `/credentials` and `/resume/download`, **server-only — never add `NEXT_PUBLIC_`**)
   - `CONTACT_RATE_LIMIT_SALT` (optional, **server-only**)
3. In the Supabase SQL Editor, run the migrations **in exact order**:
   1. [`supabase/migrations/202612070001_portfolio.sql`](supabase/migrations/202612070001_portfolio.sql)
   2. [`supabase/migrations/202612070002_additional_portfolio_features.sql`](supabase/migrations/202612070002_additional_portfolio_features.sql)
   3. [`supabase/migrations/202612090003_security_hardening.sql`](supabase/migrations/202612090003_security_hardening.sql)
   - Optional standalone seed script: [`supabase/seed.sql`](supabase/seed.sql) (idempotent).
4. In **Storage**, confirm both `portfolio-media` and `portfolio-documents` buckets exist and are **Private** (`public = false`).
5. In **Authentication > Providers / Settings**:
   - **Disable public sign-ups**.
   - Create your administrator user manually (email + strong password).
   - **Enable MFA** (TOTP) on your admin account in Supabase Auth / User settings.
6. Copy that user's UUID from **Authentication > Users** and insert it into `public.admin_users`:

   ```sql
   insert into public.admin_users (user_id)
   values ('PASTE-YOUR-AUTH-USER-UUID-HERE');
   ```

7. Visit `/admin/login` to sign in.

## Vercel Deployment

1. Push the repository to GitHub and import it into Vercel.
2. Add all environment variables from `.env.example` in Vercel **Project Settings > Environment Variables** (`SUPABASE_SERVICE_ROLE_KEY` and `CONTACT_RATE_LIMIT_SALT` as server-side secrets, never `NEXT_PUBLIC_`).
3. Set `NEXT_PUBLIC_SITE_URL` to your production origin (e.g. `https://monishtembhurne.vercel.app`).
4. Deploy. Ensure all three Supabase migrations have been applied in Supabase SQL Editor.

## Security Notes

- `SUPABASE_SERVICE_ROLE_KEY` is only ever read inside `createServiceSupabase()` in `src/lib/supabase/server.ts` after server-side authorization checks.
- Public pages use ISR (`revalidate = 3600`) with a cookie-less anon client (`createAnonSupabase()`) and are invalidated immediately on admin publish/edit/unpublish via `revalidateTag(..., { expire: 0 })` and `revalidatePath(...)`.
- Private PDF credentials and uploaded resumes are never directly readable by `anon` from `storage.objects`; Next.js verifies authorization and redirects to a 60-second signed URL with `Cache-Control: private, no-store`.

## Troubleshooting

| Issue | Likely Cause & Fix |
| --- | --- |
| Site shows local CV data instead of DB | `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` missing, or migrations not applied. Check `.env.local` / Vercel env vars. |
| `/admin/login` redirect loop or unauthorized | User UUID is missing from `public.admin_users`, or cookies are blocked. Insert UUID into `admin_users` and verify `proxy.ts` is active. |
| Images or credentials return 404 / 503 | Missing `SUPABASE_SERVICE_ROLE_KEY` for private signed URLs, or project is still `draft` / soft-deleted (`deleted_at` is set). |
| Contact form rate-limit error | Exceeded 3 msgs/hr per email (1/min) or 5 msgs/hr per hashed IP (1/30s). Wait briefly before retrying. |
| Draft or deleted project visible publicly | Ensure `202612090003_security_hardening.sql` is applied and `revalidatePublicPortfolio` ran on status change. |
| TypeScript / build errors after Next upgrade | Run `npx next typegen`, `npx tsc --noEmit`, and `npm run lint`; ensure `revalidateTag` uses the two-argument Next 16 signature. |
