# Everything — Architecture & Technical Reference

This document summarizes the architecture of `MonishPortflio` after migrating from the Supabase CMS to a purely static, file-based Next.js App Router portfolio.

## Stack

- **Framework**: Next.js `16.5.0` (App Router, `force-static` pages + `generateStaticParams` for project slugs)
- **UI**: React `19.3.1`, TypeScript `5`, Tailwind CSS `4` (`@tailwindcss/turbopack`), Lucide React (`strokeWidth={1.5}`), Framer Motion (`15.0.1`)
- **Validation & Content**: `zod` (`4.6.7`), zero-dependency YAML frontmatter parser (`src/lib/frontmatter.ts`), `react-markdown` + `remark-gfm`
- **Email Delivery (Optional)**: Resend HTTP API via `fetch` in `src/app/contact-actions.ts`

## Directory Map

- `content/` — Single source of truth (`profile.json`, `experience.json`, `education.json`, `certifications.json`, `skills.json`, `projects/*.md`)
- `public/` — Static assets referenced by `/content` paths (verified at build time by `scripts/check-content-images.ts`)
- `src/lib/` — Zod schemas (`content-schema.ts`), loader (`content.ts`), frontmatter parser (`frontmatter.ts`), contact validation & rate-limit (`contact-validation.ts`, `rate-limit.ts`), motion helpers (`motion.ts`, `use-reduced-motion.ts`), URL/video validators (`url-safety.ts`, `video.ts`), icon mapper (`tech-icons.tsx`)
- `src/components/` — Public portfolio sections, filterable project explorer, interactive SVG architecture diagram, step walkthrough, printable resume controls, contact form, motion primitives, UI primitives (`src/components/ui/`)
- `src/app/` — Public routes (`/`, `/projects`, `/projects/[slug]`, `/about`, `/experience`, `/skills`, `/contact`, `/resume`, `/resume/download`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/projects/[slug]/opengraph-image`)
- `tests/` — Unit tests (`content-validation.test.ts`, `contact-validation.test.ts`, `url-and-video.test.ts`, `feature-validation.test.ts`)
- `_archive_supabase/` — Archived Supabase migrations, proxy middleware, auth helpers, upload validators, `/admin` routes, `/credentials` route, and admin components (excluded in `tsconfig.json` and `eslint.config.mjs`)

## Content Pipeline

1. `src/lib/frontmatter.ts` parses YAML frontmatter (`key: value`, nested maps, arrays, booleans, numbers, nulls) and splits out the Markdown body.
2. `src/lib/content-schema.ts` defines strict Zod schemas (`profileSchema`, `experienceListSchema`, `educationListSchema`, `certificationListSchema`, `skillsListSchema`, `projectFrontmatterSchema`) rejecting non-HTTPS external links, malformed dates, non-root local asset paths, invalid video URLs, or dangling architecture edges.
3. `src/lib/content.ts` validates and caches parsed content in memory during server build/render and exposes typed helpers: `getProfile`, `getExperience`, `getEducation`, `getCertifications`, `getSkillCategories`, `getSkills`, `getProjects`, `getFeaturedProjects`, `getProject`, and `getSiteContent`.
4. `scripts/check-content-images.ts` runs before `next build` (`npm run check:content`) so missing files under `public/` fail the build immediately.

## Security & Motion Guarantees

- **CSP & Headers (`next.config.ts`)**: Strict Content-Security-Policy (`default-src 'self'`, `object-src 'none'`, `frame-src` limited to YouTube nocookie & Vimeo), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, and `Permissions-Policy`.
- **Contact Abuse Controls (`src/app/contact-actions.ts`)**: Zod length caps, honeypot (`website`), form timing check (`isValidSubmissionTiming` requiring `>= 2000ms`), and SHA-256 hashed IP in-memory limiter (`30s` cooldown, max `5/hour`).
- **Reduced Motion & Hydration**: `<MotionConfig reducedMotion="user">` wraps the app in `src/components/motion/motion-provider.tsx`; client animations read `useHydratedReducedMotion()` (`useSyncExternalStore` defaulting to `false` on SSR/hydration) to avoid SSR hydration mismatches while respecting OS Reduced Motion preferences; `globals.css` includes a global `@media (prefers-reduced-motion: reduce)` rule; only `transform` and `opacity` are animated.
- **URL Safety (`src/lib/url-safety.ts`, `src/lib/video.ts`)**: Blocks `javascript:`, `data:`, non-HTTPS links in Markdown and converts only valid YouTube/Vimeo URLs into privacy-enhanced embed URLs.

## Windows Build Note

On Windows with Node.js >= 24, `next.config.ts` sets `experimental.turbopackPluginRuntimeStrategy` to `"forceWorkerThreads"` when `process.platform === "win32"` (and `"childProcesses"` on Linux/Vercel) so local `next build` works without child-process loopback restrictions.
