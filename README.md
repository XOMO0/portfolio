# Monish Tembhurne — Developer Portfolio

A static, file-based developer portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS 4**, **Framer Motion**, and **Lucide React**.

There is **no database, no login, and no admin panel**. All profile details, experience, education, skills, certifications, and project case studies live directly in `/content` as version-controlled JSON and Markdown files, validated with Zod and compiled at build time into static HTML.

---

## Features

- **100% Static & Database-Free**: Content loads from `/content` at build time using Node.js `fs` and Zod schemas (`src/lib/content-schema.ts`). Zero external DB latency or paused free-tier databases.
- **Recruiter-First Information Architecture**:
  - Clean 5-section home overview: **Hero** (`#home`), **Selected Work** (`#work`), **Experience & Internships** (`#experience`), **Education & Skills** (`#education`), and **Contact** (`#contact`).
  - Dedicated pages for `/projects` (category & technology URL-synced filtering), `/projects/[slug]` (structured case study, interactive architecture diagram, walkthrough, video embed), `/experience`, `/skills`, `/about`, `/contact`, and `/resume` (`@media print` A4/Letter formatting + `/resume/download` route).
- **Build-Time Asset & Schema Verification**: `npm run check:content` validates every `/content` file against Zod schemas and confirms every referenced image or PDF exists under `/public`.
- **Dark-First + System Light Theme**: Refined CSS design token system with a zero-flash theme script (`beforeInteractive`) and accessible theme switcher.
- **Accessible & Reduced-Motion Safe**: Respects `prefers-reduced-motion`, uses `useHydratedReducedMotion` + `<MotionConfig reducedMotion="user">`, keyboard-accessible dialogs/tabs/skip-link, and semantic headings.
- **Contact Form via Resend (Optional)**: Server Action validates input with Zod, enforces a honeypot field, submission timing check (`>= 2s`), and hashed-IP in-memory rate limiting (`30s` cooldown / `5` requests per hour), then sends email via Resend REST API—with a clean `mailto:` fallback when Resend environment variables are not configured.
- **Security Headers & SEO**: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, dynamic Open Graph images (`/opengraph-image`, `/projects/[slug]/opengraph-image`), `Person` JSON-LD, `/robots.txt`, and `/sitemap.xml`.

---

## Quick Start

### Prerequisites
- **Node.js 20+** and **npm**

### Local Development
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000). Everything runs immediately without any `.env` file or database setup.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server. |
| `npm run check:content` | Validates all `/content/*.json` and `/content/projects/*.md` files with Zod and verifies referenced assets in `/public`. |
| `npm run build` | Runs `npm run check:content` followed by `next build` to generate the production static bundle. |
| `npm run start` | Serves the production build locally. |
| `npm run lint` | Runs ESLint across `src/`, `tests/`, and `scripts/` (ignoring `_archive_supabase/`). |
| `npm test` | Runs Node's test runner via `tsx --test tests/*.test.ts`. |

---

## Content Structure (`/content`)

```text
content/
  profile.json          # Name, headline, shortBio, about, location, email, socialLinks, resume config, photo
  experience.json       # Internships and work roles (ordered newest first)
  education.json        # Degrees, institution, years, optional highlights/certificate PDF
  certifications.json   # Certifications and optional verification URLs / PDFs
  skills.json           # Categorized technical skills
  projects/
    dashe-pos.md        # Project case studies in YAML frontmatter + Markdown
    face-recognition.md
    machine-learning.md
    power-bi-analytics.md
```

### Sample Project File (`content/projects/example-project.md`)

```markdown
---
title: "Real-Time Defect Detector"
category: "Computer Vision"
summary: "Automated camera inspection pipeline that flags PCB defects at line speed."
outcome: "Reduced manual visual inspection load on test batches using YOLOv8 inference."
role: "ML Engineer"
status: "published"
featured: true
order: 5
timeline: "2026"
tech:
  - "Python"
  - "OpenCV"
  - "FastAPI"
links:
  live: null
  source: "https://github.com/username/repo"
  video: null
cover:
  src: "/images/projects/defect-detector-cover.png"
  width: 1200
  height: 750
  alt: "Defect detector inference view"
gallery: []
architecture: null
walkthrough: null
---

## Overview

Context on why the system exists and who uses it.

## Problem

Constraints, accuracy targets, or bottlenecks solved.

## What I Built

Concrete components, models, APIs, and UI delivered.

## Architecture

Data flow from camera capture to inference and alert storage.

## Result & What's Next

Outcomes, limitations, and planned improvements.
```

---

## How to Update My Portfolio

1. **Edit content files**: Update JSON files in `content/` or edit/add a Markdown file in `content/projects/<slug>.md`.
2. **Add images or PDFs**: Put images under `public/images/...` (e.g. `public/images/projects/<slug>.png`) or PDFs under `public/resume/` and reference them with paths starting with `/` (for example `/images/projects/<slug>.png`).
3. **Validate locally**:
   ```bash
   npm run check:content
   npm test
   npm run build
   ```
4. **Commit and push**:
   ```bash
   git add content public
   git commit -m "content: update projects and profile"
   git push
   ```
5. **Automatic deployment**: Vercel automatically builds and deploys the updated portfolio whenever commits reach your main branch.

---

## Environment Variables & Contact Form

Copy `.env.example` to `.env.local` if you want to enable live email delivery from `/contact`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended in production | Canonical base URL for Open Graph, canonical links, `sitemap.xml`, and `robots.txt`. |
| `RESEND_API_KEY` | Optional | Resend API key for sending contact form submissions. |
| `CONTACT_TO_EMAIL` | Optional | Destination inbox for contact messages. |
| `CONTACT_FROM_EMAIL` | Optional | Verified sender address in Resend (e.g. `"Portfolio Contact <onboarding@resend.dev>"`). |
| `CONTACT_RATE_LIMIT_SALT` | Optional | Optional server-side salt string. |

> [!NOTE]
> When Resend variables are omitted, the portfolio runs without errors and directs visitors to email you via the clickable `mailto:` link.

### Spam & Rate-Limiting Note

Because there is no database, `src/lib/rate-limit.ts` uses an **in-memory per-instance rate limiter** (`30s` cooldown and `5` submissions/hour per SHA-256 hashed IP) combined with a honeypot field and a `>= 2s` form-timing check. On serverless platforms (like Vercel), cold starts or scaled instances reset in-memory buckets. If you ever need persistent cross-instance bot protection, add **Cloudflare Turnstile** (or Upstash Redis) to `src/app/contact-actions.ts`.

---

## Deploying to Vercel

1. Push the repository to GitHub.
2. Import the project in **Vercel** (`Framework Preset: Next.js`, default Build Command `npm run build`).
3. *(Optional)* Add `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` in **Project Settings -> Environment Variables**.
4. Deploy.
5. *(Optional)* Attach a custom domain under **Project Settings -> Domains** and update `NEXT_PUBLIC_SITE_URL` to match your domain.

---

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| **Contact form shows "Direct email delivery is not configured yet"** | `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, or `CONTACT_FROM_EMAIL` is unset or empty. | Add all three variables in Vercel / `.env.local` and ensure `CONTACT_FROM_EMAIL` is a verified Resend sender. |
| **Image or resume PDF does not show** | Wrong path or missing file in `public/`. | Ensure the path starts with `/` (e.g. `/images/me.jpg`), exists at `public/images/me.jpg`, and passes `npm run check:content`. |
| **`npm run build` fails on content validation** | Invalid frontmatter/JSON field, broken local asset path, or invalid `https://` / video URL. | Read the exact Zod error message from `npm run check:content`, fix the referenced JSON or Markdown field, and re-run. |
| **Changes committed aren't visible live** | Pushed to a non-production branch or build failed on Vercel. | Check Vercel **Deployments** logs, confirm you pushed to the production branch, and clear browser cache if needed. |

---

## Archive Notice

The previous Supabase schema, migrations, authentication utilities, and admin CMS components are preserved for reference in `_archive_supabase/` (excluded from TypeScript compilation, ESLint, and Next.js bundling).
