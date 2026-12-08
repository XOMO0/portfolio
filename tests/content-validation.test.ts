import test from "node:test";
import assert from "node:assert/strict";
import { parseFrontmatter } from "../src/lib/frontmatter";
import {
  projectFrontmatterSchema,
  profileSchema,
} from "../src/lib/content-schema";
import {
  getProfile,
  getExperience,
  getEducation,
  getCertifications,
  getSkillCategories,
  getProjects,
  getFeaturedProjects,
  getProject,
} from "../src/lib/content";

test("all repository /content files load cleanly and pass Zod validation", () => {
  const profile = getProfile();
  assert.equal(profile.name, "Monish Tembhurne");
  assert.ok(profile.email.includes("@"));

  const experience = getExperience();
  assert.ok(experience.length >= 2);
  assert.ok(experience[0].start >= experience[1].start);
  const fpt = experience.find((item) => item.id === "fpt-internship");
  assert.equal(fpt?.location, "Da Nang, Vietnam");
  assert.equal(fpt?.logo?.src, "/images/logos/fpt-university.svg");
  assert.equal(fpt?.countryFlag?.src, "/images/flags/vietnam.svg");
  assert.equal(fpt?.documents[0]?.file, "/certificates/fpt-university-internship-da-nang.pdf");

  const education = getEducation();
  assert.ok(education.length >= 1);
  assert.equal(education[0]?.logo?.src, "/images/logos/dypiu-pune.svg");
  assert.equal(education[0]?.certificate, "/certificates/dypiu-btech-degree.pdf");

  const certifications = getCertifications();
  assert.equal(certifications.length, 7);
  assert.ok(certifications.every((c) => Boolean(c.previewImage)));
  assert.ok(certifications.some((c) => c.location === "Da Nang, Vietnam"));
  assert.ok(certifications.some((c) => c.location === "Pune, India"));
  assert.ok(certifications.some((c) => c.location === "Online"));

  const skills = getSkillCategories();
  assert.ok(skills.length >= 1);

  const publishedProjects = getProjects();
  assert.equal(publishedProjects.length, 4);
  const featured = getFeaturedProjects(3);
  assert.equal(featured.length, 3);
  assert.ok(featured.every((p) => p.featured));

  const dashe = getProject("dashe-pos");
  assert.ok(dashe);
  assert.equal(dashe?.slug, "dashe-pos");
  assert.equal(dashe?.cover?.src, "/images/projects/dashe-pos/products-inventory.jpg");
  assert.equal(dashe?.media.length, 4);
  assert.ok(dashe?.sections.overview);
  assert.ok(dashe?.sections.whatIBuilt);
  assert.ok(dashe?.sections.architecture);
  assert.ok(dashe?.sections.result);
});

test("projectFrontmatterSchema accepts valid interactive architecture and walkthrough definitions", () => {
  const valid = projectFrontmatterSchema.parse({
    title: "Pipeline App",
    category: "AI Systems",
    summary: "A valid summary with at least ten characters.",
    outcome: "A valid outcome with at least ten characters.",
    role: "Developer",
    tech: ["Python", "SQLite"],
    architecture: {
      nodes: [
        { id: "ui", title: "UI", category: "frontend", description: "Client", technology: "Flutter", x: 60, y: 120 },
        { id: "state", title: "State", category: "backend", description: "Store", technology: "Riverpod", x: 300, y: 120 },
        { id: "db", title: "SQLite", category: "database", description: "Storage", technology: "SQLite", x: 540, y: 120 },
      ],
      edges: [
        { id: "e1", source: "ui", target: "state", label: "Dispatches", description: "Actions" },
        { id: "e2", source: "state", target: "db", label: "Persists", description: "Queries" },
      ],
    },
    walkthrough: {
      enabled: true,
      animationPreset: "slide",
      steps: [
        { id: "s1", title: "Step 1", description: "First interactive step." },
      ],
    },
  });
  assert.equal(valid.architecture?.nodes.length, 3);
  assert.equal(valid.walkthrough?.steps.length, 1);
});

test("parseFrontmatter handles nested objects, arrays, booleans, numbers, and body markdown", () => {
  const sample = `---
title: "Sample Project"
category: "AI Systems"
summary: "Short summary explaining what this system does."
outcome: "Measured outcome or primary technical capability."
role: "Author"
featured: true
order: 2
tech:
  - "Python"
  - "Next.js"
links:
  live: null
  source: "https://github.com/example/repo"
---

## Overview

Detailed case study body.`;

  const { data, content } = parseFrontmatter(sample);
  const parsed = projectFrontmatterSchema.parse(data);
  assert.equal(parsed.title, "Sample Project");
  assert.equal(parsed.featured, true);
  assert.equal(parsed.order, 2);
  assert.deepEqual(parsed.tech, ["Python", "Next.js"]);
  assert.equal(parsed.links.live, null);
  assert.equal(parsed.links.source, "https://github.com/example/repo");
  assert.match(content, /^## Overview/);
});

test("projectFrontmatterSchema rejects dangling architecture edges and unsafe video URLs", () => {
  const badArchitecture = projectFrontmatterSchema.safeParse({
    title: "Bad Arch",
    category: "Web",
    summary: "A valid summary of at least ten characters.",
    outcome: "A valid outcome of at least ten characters.",
    role: "Developer",
    tech: ["TypeScript"],
    architecture: {
      nodes: [
        {
          id: "n1",
          title: "Client",
          category: "frontend",
          description: "UI",
          technology: "React",
          x: 100,
          y: 100,
        },
      ],
      edges: [
        {
          id: "e1",
          source: "n1",
          target: "missing-node",
          label: "Calls",
          description: "Missing target",
        },
      ],
    },
  });
  assert.equal(badArchitecture.success, false);

  const badVideo = projectFrontmatterSchema.safeParse({
    title: "Bad Video",
    category: "Web",
    summary: "A valid summary of at least ten characters.",
    outcome: "A valid outcome of at least ten characters.",
    role: "Developer",
    tech: ["TypeScript"],
    links: {
      video: "javascript:alert(1)",
    },
  });
  assert.equal(badVideo.success, false);
});

test("profileSchema enforces valid email and local asset paths starting with /", () => {
  const invalidAsset = profileSchema.safeParse({
    name: "Monish Tembhurne",
    headline: "Data Science & AI",
    shortBio: "Valid short bio length for profile.",
    location: "Pune, India",
    email: "test@example.com",
    photo: {
      src: "https://example.com/external.png",
      width: 400,
      height: 400,
      alt: "Portrait",
    },
    siteTitle: "Portfolio",
    siteDescription: "Portfolio description.",
  });
  assert.equal(invalidAsset.success, false);
});

