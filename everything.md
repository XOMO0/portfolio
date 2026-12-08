# MonishPortflio - Complete Technical Documentation

This document provides a comprehensive overview of the **MonishPortflio** project, detailing its architecture, code structure, database schema, features, security model, and deployment workflows.

---

## 1. Project Overview

**MonishPortflio** is a high-performance, modern developer portfolio and administrative CMS built for Monish Tembhurne. It is engineered using:
- **Framework**: Next.js App Router (`16.5.0`) with React (`19.3.1`) and TypeScript.
- **Styling & Animation**: Tailwind CSS (`4.3.3`) and Framer Motion (`15.0.1`).
- **Icons**: Lucide React (`1.88.0`).
- **Validation**: Zod (`4.6.7`) and custom validation utilities.
- **Backend & Database**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`) with PostgreSQL, Row Level Security (RLS), private storage buckets, and server actions.
- **Testing**: Node.js built-in test runner via `tsx`.

---

## 2. Directory & Code Architecture

```text
MonishPortflio/
├── src/
│   ├── app/                    # Next.js App Router pages, server actions, and API routes
│   │   ├── admin/              # Private CMS dashboard and management pages
│   │   ├── contact-actions.ts  # Contact form submission and validation actions
│   │   ├── credentials/        # Secure credential file serving route
│   │   ├── experience/         # Experience & career timeline page
│   │   ├── layout.tsx          # Root layout with global providers and styling
│   │   ├── page.tsx            # Main public portfolio landing page
│   │   ├── robots.txt/         # Dynamic robots.txt route
│   │   ├── resume/             # Print-friendly resume view and download endpoint
│   │   ├── skills/             # Skills matrix and expertise page
│   │   └── sitemap.xml/        # Dynamic sitemap generator
│   ├── components/             # Reusable UI, layout, and CMS editor components
│   │   ├── admin-nav.tsx       # Admin navigation bar
│   │   ├── architecture-diagram.tsx # Interactive architecture map component
│   │   ├── architecture-lazy.tsx # Lazy loaded architecture diagram wrapper
│   │   ├── confirm-submit.tsx  # Confirmation dialog wrapper for destructive actions
│   │   ├── contact-form.tsx    # Interactive contact form with honeypot & validation
│   │   ├── fade-in.tsx         # Scroll fade-in animation wrapper
│   │   ├── floating-nav.tsx    # Sticky floating navigation header
│   │   ├── markdown-content.tsx # Safe Markdown renderer using react-markdown
│   │   ├── markdown-editor.tsx # Markdown editing component
│   │   ├── project-explorer.tsx # Filterable, searchable public project grid
│   │   ├── project-feature-editors.tsx # Project feature checklist/detail editors
│   │   ├── project-form.tsx    # Project create/edit form for CMS
│   │   ├── project-media-list.tsx # Gallery management list for project media
│   │   ├── project-media-manager.tsx # Media upload, WebP conversion, and caption manager
│   │   ├── project-walkthrough.tsx # Step-by-step project walkthrough viewer
│   │   ├── resume-actions.tsx  # Resume download / print trigger actions
│   │   ├── resume-custom-section-editor.tsx # CMS editor for custom resume sections
│   │   ├── reveal.tsx          # Scroll reveal motion wrapper
│   │   └── video-embed.tsx     # Responsive YouTube & Vimeo embed player
│   └── lib/                    # Core business logic, validation, and clients
│       ├── auth.ts             # Administrator session and authorization checks
│       ├── contact-validation.ts # Zod validation schemas for contact submissions
│       ├── content.ts          # Hybrid content fetching (Supabase primary + local CV fallback)
│       ├── feature-validation.ts # Validation rules for project architecture and walkthroughs
│       ├── video.ts            # Video URL parser (YouTube/Vimeo validation & embed formatting)
│       └── supabase/
│           ├── browser.ts      # Client-side Supabase browser client
│           └── server.ts       # Server-side Supabase SSR client
├── supabase/
│   └── migrations/             # PostgreSQL database migrations and seed data
│       ├── 202612070001_portfolio.sql # Core tables, RLS policies, buckets, and seed data
│       └── 202612070002_additional_portfolio_features.sql # Additional tables, walkthroughs, custom sections
├── tests/                      # Automated test suites
│   ├── contact-validation.test.ts # Tests for contact form validation and rate limits
│   └── feature-validation.test.ts # Tests for architecture and walkthrough data validation
├── package.json                # Dependencies and npm scripts
├── tsconfig.json               # TypeScript configuration
├── next.config.ts              # Next.js configuration
└── README.md                   # Quick start guide
```

---

## 3. Database Schema & Supabase Setup

The database is structured around two migration files executed in Supabase SQL Editor:
1. **`202612070001_portfolio.sql`**:
   - Creates tables for `profiles`, `projects`, `project_media`, `experiences`, `skills`, `education`, `certifications`, `contact_messages`, and `admin_users`.
   - Establishes Row Level Security (RLS) policies allowing public read access to published items and restricted admin write access.
   - Configures two private storage buckets (`project-media` and `credentials`).
   - Implements rate-limiting and honeypot checks via database functions/RPC for contact messages.
   - Seeds 4 initial draft projects and comprehensive CV data.
2. **`202612070002_additional_portfolio_features.sql`**:
   - Adds tables for project architecture diagrams (`project_architecture`), step-by-step walkthroughs (`project_walkthrough_steps`), resume versions (`resume_versions`), and custom resume sections (`resume_custom_sections`).
   - Updates RLS policies and storage rules for architecture and walkthrough assets.

---

## 4. Key Features & Functionality

### A. Public Portfolio
- **Hero & Landing**: Engaging introduction with dynamic navigation (`floating-nav.tsx`).
- **Project Explorer**: Filterable and searchable grid of developer projects with status handling (draft projects remain private).
- **Interactive Architecture Diagrams**: Visualizing system design per project.
- **Project Walkthroughs**: Step-by-step guided feature inspection.
- **Video Embeds**: Safe, responsive embeds for YouTube and Vimeo URLs.
- **Resume Page**: Clean, print-friendly CV layout (`/resume`) generated dynamically from published profile and experience data, with PDF download support (`/resume/download`).

### B. Administrative CMS (`/admin`)
- **Project CRUD & Publishing**: Create, update, delete, and publish/unpublish projects with markdown descriptions.
- **Media Manager**: Upload images (JPG, PNG, WebP) with client-side compression/WebP conversion, captioning, ordering, and cover selection.
- **Inbox & Contact Management**: Secure inbox for contact form enquiries with search, status updates, private notes, and CSV export.
- **Profile & Content Editors**: Manage skills, experiences, education, certifications, and resume versions.

### C. Resilience & Local Fallback
- The app includes robust fallback content in `src/lib/content.ts`. If Supabase credentials are not yet configured, the public portfolio operates seamlessly using local CV data.

---

## 5. Testing & Quality Assurance

Automated tests are located in the `tests/` directory and can be executed via:
```bash
npm test
```
- **`tests/contact-validation.test.ts`**: Validates email formats, message lengths, name fields, and anti-spam rules.
- **`tests/feature-validation.test.ts`**: Ensures project architecture diagrams, walkthrough steps, and feature configurations comply with schema requirements.

---

## 6. Build and Deployment

- **Development**: `npm run dev`
- **Production Build**: `npm run build`
- **Production Start**: `npm run start`
- **Linter**: `npm run lint`
- **Type Checking**: `npx tsc --noEmit`

Deployment is streamlined for **Vercel** with **Supabase** backend services (see `README.md` for environment variable configuration).
