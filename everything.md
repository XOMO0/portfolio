# MonishPortflio — Complete Technical Documentation

This document describes the architecture, security model, caching strategy, design system, and verification setup of **MonishPortflio**.

---

## 1. Stack & Overview

- **Framework**: Next.js 16 App Router (`16.5.0`), React `19.3.1`, TypeScript `5+`
- **Styling & UI**: Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), CSS variables design tokens, `next/font/google` (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Motion & Icons**: Framer Motion `15.0.1`, Lucide React `1.88.0` (`strokeWidth={1.5}`)
- **Validation**: Zod `4.6.7`, custom binary upload sanitization (`src/lib/upload-validation.ts`), strict URL/video parsing (`src/lib/video.ts`, `src/lib/url-safety.ts`)
- **Backend**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`) with PostgreSQL, Row Level Security (RLS), RPC functions, and private Storage buckets
- **Testing**: Node.js built-in test runner via `tsx` (`tests/*.test.ts`)

---

## 2. Directory Structure

```text
MonishPortflio/
├── next.config.ts               # CSP + security headers, next/image localPatterns & remotePatterns
├── .env.example                 # Required/optional public & server-only environment variables
├── supabase/
│   ├── migrations/
│   │   ├── 202612070001_portfolio.sql
│   │   ├── 202612070002_additional_portfolio_features.sql
│   │   └── 202612090003_security_hardening.sql
│   └── seed.sql                 # Standalone idempotent seed data
├── src/
│   ├── proxy.ts                 # Next.js 16 session refresh proxy
│   ├── app/
│   │   ├── layout.tsx           # Fonts, theme-init script, viewport, root metadata
│   │   ├── opengraph-image.tsx  # Dynamic site OG image
│   │   ├── page.tsx             # ISR homepage + Person JSON-LD structured data
│   │   ├── template.tsx         # Smooth reduced-motion-safe page transitions
│   │   ├── contact-actions.ts   # Contact validation + SHA-256 IP/fingerprint rate limit
│   │   ├── projects/            # ISR project archive + [slug] case study + dynamic OG image
│   │   ├── about/ experience/ skills/ contact/ resume/
│   │   ├── credentials/[...path]/route.ts  # Auth-checked 60s signed URL redirect
│   │   ├── media/[...path]/route.ts        # Auth-checked media proxy (published vs draft)
│   │   ├── resume/download/route.ts        # Auth-checked 60s signed URL redirect
│   │   └── admin/               # Protected CMS routes, actions, mutations, CSV export
│   ├── components/
│   │   ├── ui/                  # Button, Badge, Tag, Card, IconBadge, SectionHeading, Divider
│   │   ├── motion/              # Stagger, ParallaxLayer, Magnetic, TiltCard, ScrollProgress, AnimatedText
│   │   ├── floating-nav.tsx     # Auto-hide glass nav, layoutId indicator, theme toggle, skip link
│   │   ├── hero-section.tsx     # Masked headline, rotating roles, spotlight background
│   │   ├── project-explorer.tsx # URL-synced filters, sticky mobile filters, bento grid, skeletons
│   │   ├── project-gallery.tsx  # Screenshot grid + keyboard/swipe lightbox
│   │   ├── experience-timeline.tsx # Scroll-drawn vertical progress rail timeline
│   │   ├── contact-form.tsx     # Floating labels, inline validation, status states
│   │   └── ...                  # Admin editors, MarkdownEditor, ArchitectureLazy, Walkthrough
│   └── lib/
│       ├── auth.ts              # verifyAdminFromClient(), getAdmin(), requireAdmin()
│       ├── cache.ts             # CACHE_TAGS + revalidatePublicPortfolio()
│       ├── content.ts           # Cookie-less ISR getSiteContent() + localContent fallback
│       ├── motion.ts            # Shared EASE_OUT, DURATION, variants
│       ├── tech-icons.tsx       # Centralized technology -> Lucide icon mapping
│       ├── upload-validation.ts # Magic-byte check + lossless EXIF/XMP stripping (JPEG/PNG/WebP/PDF)
│       ├── url-safety.ts        # sanitizeMarkdownUrl() blocking javascript:/data:/vbscript://
│       ├── video.ts             # Allow-listed YouTube & Vimeo ID extraction
│       └── supabase/            # browser.ts, server.ts (cookie, anon, service-role clients)
└── tests/
    ├── auth-and-rls.test.ts
    ├── contact-validation.test.ts
    ├── feature-validation.test.ts
    ├── upload-validation.test.ts
    └── url-and-video.test.ts
```

---

## 3. Database Schema & Security Model

All 15 tables in `public` have RLS enabled:
`admin_users`, `profiles`, `projects`, `project_media`, `project_technologies`, `skills`, `experience`, `education`, `certifications`, `social_links`, `site_settings`, `contact_messages`, `project_architectures`, `project_walkthroughs`, `resume_versions`.

Key hardening in `202612090003_security_hardening.sql`:
- `projects.deleted_at`: Soft-deleted projects are hidden from all anonymous/non-admin RLS policies across `projects`, `project_media`, `project_technologies`, `project_architectures`, `project_walkthroughs`, and `storage.objects`.
- `resume_versions`: Direct `SELECT` revoked from `anon`; public `/resume` reads only non-sensitive presentation fields via `SECURITY DEFINER` RPC `public.get_published_resume()`.
- `contact_messages`: Zero `anon` privileges; submissions go exclusively through `submit_contact_message(...)` with server-side length checks, honeypot check, and dual rate limits on `lower(email)` and SHA-256 `ip_hash`.
- `portfolio-documents` storage bucket: Anonymous `SELECT` policy removed. Access to `/credentials/[...path]` and `/resume/download` performs server-side authorization checks and issues 60-second signed URLs via `createServiceSupabase()`.
- Upload policies enforce allowed file extensions (`.jpg/.jpeg/.png/.webp` for `portfolio-media`, `.pdf` for `portfolio-documents`) alongside server-side magic-byte checks and metadata stripping.

---

## 4. Caching & Revalidation

- `src/lib/content.ts` wraps `fetchSiteContentUncached()` (using cookie-less `createAnonSupabase()`) in `unstable_cache` with `revalidate: 3600` and granular cache tags (`portfolio-content`, `portfolio-projects`, `portfolio-profile`, etc.).
- Public pages export `revalidate = 3600`, and `src/app/projects/[slug]/page.tsx` exports `generateStaticParams()`.
- All admin mutations call `revalidatePublicPortfolio(paths, tags)` (`src/lib/cache.ts`), invoking Next.js 16 `revalidateTag(tag, { expire: 0 })` and `revalidatePath(path)` so edits, publishes, and unpublishes reflect immediately.

---

## 5. Verification

Run all checks locally:
```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```
