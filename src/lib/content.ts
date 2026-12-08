import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache";
import { createAnonSupabase } from "@/lib/supabase/server";

export type ExperienceItem = {
  id: string;
  company: string;
  position: string;
  employment_type: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  responsibilities: string[];
  achievements?: string[];
  technologies: string[];
  logo_url?: string | null;
};

export type SkillItem = { id: string; category: string; name: string };
export type EducationItem = {
  id: string;
  institution: string;
  degree: string;
  specialization: string | null;
  passing_year: number | null;
  start_year?: number | null;
  grade?: string | null;
  description: string | null;
  certificate_url?: string | null;
};
export type ProjectItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  short_description: string;
  overview: string | null;
  problem_statement: string | null;
  objectives: string[];
  solution: string | null;
  features: string[];
  architecture: string | null;
  implementation_details: string | null;
  challenges: string | null;
  results: string | null;
  github_url: string | null;
  live_demo_url: string | null;
  video_url: string | null;
  cover_url: string | null;
  featured: boolean;
  status?: "draft" | "published";
  technologies: string[];
  media: { id: string; url: string; caption: string | null; alt_text: string }[];
  architecture_diagram?: ArchitectureDiagram | null;
  walkthrough?: Walkthrough | null;
};
export type ArchitectureNode = { id: string; title: string; category: string; description: string; technology: string; url?: string; x: number; y: number };
export type ArchitectureEdge = { id: string; source: string; target: string; label: string; description: string };
export type ArchitectureDiagram = { nodes: ArchitectureNode[]; edges: ArchitectureEdge[]; fallback_image_url?: string | null };
export type WalkthroughStep = { id: string; title: string; description: string; media_url?: string; video_url?: string };
export type Walkthrough = { steps: WalkthroughStep[]; animation_preset?: "fade" | "slide" | "scale" };
export type ResumeCustomSection = { id: string; title: string; content: string; visible: boolean; sort_order: number };
export type CertificationItem = { id: string; name: string; issuer: string | null; issue_date: string | null; description: string | null; credential_url: string | null; file_url?: string | null };
export type SocialLinkItem = { id: string; label: string; url: string };

export type SiteContent = {
  siteTitle: string;
  siteDescription: string;
  profile: {
    name: string;
    headline: string;
    summary: string;
    location: string;
    email: string;
    linkedin: string;
    github: string;
    about: string;
    resume_url: string | null;
  };
  experience: ExperienceItem[];
  skills: SkillItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  socialLinks: SocialLinkItem[];
  projects: ProjectItem[];
  resume: { headline: string; summary: string; section_order: string[]; visible_sections: string[]; custom_sections: ResumeCustomSection[]; download_source: "generated" | "uploaded" };
};

export const localContent: SiteContent = {
  siteTitle: "Monish Tembhurne - Data Scientist & AI Developer",
  siteDescription: "Data science, AI development, computer vision and practical software by Monish Tembhurne.",
  profile: {
    name: "Monish Tembhurne",
    headline: "Data Scientist | AI Developer | Computer Vision",
    summary:
      "Data Scientist and AI Developer with internship experience in machine learning, computer vision, and business intelligence. I build practical software products and explore how intelligent systems can solve real problems.",
    location: "Pune, India",
    email: "official.monishtembhurne@gmail.com",
    linkedin: "https://www.linkedin.com/in/monish-tembhurne/",
    github: "",
    about:
      "I work across machine learning, computer vision, analytics and software development. My recent experience includes CPU-optimized face recognition, regression experiments tracked with MLflow, Power BI dashboards, and an offline-first point-of-sale application.",
    resume_url: "/resume/download",
  },
  experience: [
    {
      id: "fpt-internship",
      company: "FPT University, Vietnam",
      position: "AI Developer Intern",
      employment_type: "Internship",
      start_date: "2025-12-01",
      end_date: "2026-01-31",
      description: "Built real-time face recognition and lightweight computer vision pipelines.",
      responsibilities: [
        "Built a real-time face recognition system in Python and OpenCV, optimized for CPU deployment.",
        "Developed lightweight computer vision pipelines for detection and recognition tasks.",
      ],
      technologies: ["Python", "OpenCV", "Computer Vision"],
    },
    {
      id: "labmentix-internship",
      company: "Labmentix Private Limited, Pune, India",
      position: "Data Science with AI Intern",
      employment_type: "Internship",
      start_date: "2025-08-01",
      end_date: "2026-01-31",
      description: "Worked on analytics dashboards, regression models, and experiment tracking.",
      responsibilities: [
        "Built an interactive Power BI dashboard with DAX measures from raw, unstructured data.",
        "Trained and compared Linear Regression, Random Forest, and Gradient Boosting regression models using RMSE, MAE, and R².",
        "Tracked machine learning experiments with MLflow for reproducibility and model comparison.",
      ],
      technologies: ["Power BI", "DAX", "Scikit-learn", "MLflow"],
    },
  ],
  skills: [
    ["Programming", "Python SQL"],
    ["Machine Learning", "Scikit-learn Linear Regression Random Forest Gradient Boosting MLflow"],
    ["Computer Vision", "OpenCV Face Recognition Real-Time Detection"],
    ["Data Analytics", "Power BI DAX Exploratory Data Analysis Data Modeling Data Visualization"],
    ["Software Development", "Flutter Dart SQLite Riverpod Git GitHub Actions"],
    ["Engineering", "CI/CD Automated Testing Static Analysis"],
  ].flatMap(([category, names]) =>
    names.split(" ").map((name, index) => ({
      id: `${category}-${index}-${name}`,
      category,
      name,
    })),
  ),
  education: [
    {
      id: "dypiu-btech",
      institution: "D Y Patil International University, Pune",
      degree: "B.Tech in Computer Science",
      specialization: "Data Science",
      passing_year: 2025,
      description: "Bachelor of Technology in Computer Science and Engineering (Data Science).",
    },
  ],
  certifications: [],
  socialLinks: [{ id: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/monish-tembhurne/" }],
  projects: [],
  resume: {
    headline: "Data Scientist | AI Developer | Computer Vision",
    summary:
      "Data Scientist and AI Developer with internship experience in machine learning, computer vision, and business intelligence. I build practical software products and explore how intelligent systems can solve real problems.",
    section_order: ["experience", "education", "skills", "projects", "certifications"],
    visible_sections: ["experience", "education", "skills", "projects"],
    custom_sections: [],
    download_source: "generated",
  },
};

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

type ProjectJoinRow = Omit<ProjectItem, "technologies" | "media" | "cover_url"> & {
  cover_path: string | null;
  project_technologies: { technology: string }[];
  project_media: { id: string; storage_path: string; caption: string | null; alt_text: string; sort_order: number }[];
};

async function fetchSiteContentUncached(): Promise<SiteContent> {
  const supabase = createAnonSupabase();
  if (!supabase) return localContent;

  try {
    const [
      profileResult,
      experienceResult,
      skillsResult,
      educationResult,
      certificationsResult,
      socialLinksResult,
      projectsResultInitial,
      settingsResult,
      diagramsResult,
      walkthroughsResult,
      resumeRpcResult,
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("is_public", true).limit(1).maybeSingle(),
      supabase.from("experience").select("*").eq("is_published", true).order("sort_order"),
      supabase.from("skills").select("*").eq("is_visible", true).order("sort_order"),
      supabase.from("education").select("*").eq("is_published", true).order("sort_order"),
      supabase.from("certifications").select("*").eq("is_published", true).order("sort_order"),
      supabase.from("social_links").select("id,label,url").eq("is_visible", true).order("sort_order"),
      supabase
        .from("projects")
        .select("*, project_technologies(technology), project_media(id, storage_path, caption, alt_text, sort_order)")
        .eq("status", "published")
        .is("deleted_at", null)
        .order("sort_order"),
      supabase.from("site_settings").select("key,value").in("key", ["site_title", "site_description"]),
      supabase.from("project_architectures").select("project_id,nodes,edges,fallback_image_path").eq("is_published", true),
      supabase.from("project_walkthroughs").select("project_id,steps,animation_preset").eq("is_enabled", true),
      supabase.rpc("get_published_resume"),
    ]);

    const projectsResult =
      projectsResultInitial.error
        ? await supabase
            .from("projects")
            .select("*, project_technologies(technology), project_media(id, storage_path, caption, alt_text, sort_order)")
            .eq("status", "published")
            .order("sort_order")
        : projectsResultInitial;

    const resumeRow = Array.isArray(resumeRpcResult.data)
      ? resumeRpcResult.data[0]
      : resumeRpcResult.data ??
        (!resumeRpcResult.error
          ? null
          : (
              await supabase
                .from("resume_versions")
                .select("headline,summary,section_order,visible_sections,custom_sections,download_source")
                .eq("is_published", true)
                .limit(1)
                .maybeSingle()
            ).data);

    const profile = profileResult.data;
    const diagrams = new Map((diagramsResult.data ?? []).map((row) => [row.project_id, row]));
    const walkthroughs = new Map((walkthroughsResult.data ?? []).map((row) => [row.project_id, row]));
    const projects: ProjectItem[] = ((projectsResult.data ?? []) as unknown as ProjectJoinRow[]).map((row) => {
      const diagram = diagrams.get(row.id);
      const walkthrough = walkthroughs.get(row.id);
      return {
        ...row,
        status: "published",
        objectives: asStringArray(row.objectives),
        features: asStringArray(row.features),
        technologies: (row.project_technologies ?? []).map((technology) => technology.technology),
        cover_url: row.cover_path ? mediaUrl(row.cover_path) : null,
        media: (row.project_media ?? [])
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((media) => ({
            id: media.id,
            url: mediaUrl(media.storage_path),
            caption: media.caption,
            alt_text: media.alt_text,
          })),
        architecture_diagram: diagram
          ? {
              nodes: Array.isArray(diagram.nodes) ? (diagram.nodes as ArchitectureNode[]) : [],
              edges: Array.isArray(diagram.edges) ? (diagram.edges as ArchitectureEdge[]) : [],
              fallback_image_url: diagram.fallback_image_path ? mediaUrl(diagram.fallback_image_path) : null,
            }
          : null,
        walkthrough: walkthrough
          ? {
              steps: Array.isArray(walkthrough.steps)
                ? (walkthrough.steps as WalkthroughStep[]).map((step) => ({
                    ...step,
                    media_url: step.media_url && !step.media_url.startsWith("http") ? mediaUrl(step.media_url) : step.media_url,
                  }))
                : [],
              animation_preset: ["fade", "slide", "scale"].includes(walkthrough.animation_preset)
                ? (walkthrough.animation_preset as "fade" | "slide" | "scale")
                : "fade",
            }
          : null,
      };
    });

    const settings = Object.fromEntries(
      ((settingsResult.data ?? []) as { key: string; value: string | null }[]).map((row) => [row.key, row.value]),
    );

    return {
      siteTitle: settings.site_title ?? localContent.siteTitle,
      siteDescription: settings.site_description ?? localContent.siteDescription,
      profile: profile
        ? {
            name: profile.name,
            headline: profile.headline,
            summary: profile.summary,
            location: profile.location ?? "",
            email: profile.email ?? "",
            linkedin: profile.linkedin_url ?? "",
            github: profile.github_url ?? "",
            about: profile.about ?? "",
            resume_url: "/resume/download",
          }
        : { ...localContent.profile, resume_url: "/resume/download" },
      experience: ((experienceResult.data ?? localContent.experience) as (ExperienceItem & { logo_path?: string | null })[]).map(
        (item) => ({ ...item, logo_url: item.logo_path ? mediaUrl(item.logo_path) : null }),
      ),
      skills: (skillsResult.data ?? localContent.skills) as SkillItem[],
      education: ((educationResult.data ?? localContent.education) as (EducationItem & { certificate_path?: string | null })[]).map(
        (item) => ({ ...item, certificate_url: item.certificate_path ? credentialUrl(item.certificate_path) : null }),
      ),
      certifications: ((certificationsResult.data ?? localContent.certifications) as (CertificationItem & { file_path?: string | null })[]).map(
        (item) => ({ ...item, file_url: item.file_path ? credentialUrl(item.file_path) : null }),
      ),
      socialLinks: (socialLinksResult.data ?? localContent.socialLinks) as SocialLinkItem[],
      projects,
      resume: resumeRow
        ? {
            headline: resumeRow.headline,
            summary: resumeRow.summary,
            section_order: resumeRow.section_order ?? localContent.resume.section_order,
            visible_sections: resumeRow.visible_sections ?? localContent.resume.visible_sections,
            custom_sections: Array.isArray(resumeRow.custom_sections) ? (resumeRow.custom_sections as ResumeCustomSection[]) : [],
            download_source: resumeRow.download_source === "uploaded" ? "uploaded" : "generated",
          }
        : localContent.resume,
    };
  } catch {
    return localContent;
  }
}

const getCachedSiteContent = unstable_cache(fetchSiteContentUncached, ["site-content-v1"], {
  revalidate: 3600,
  tags: [
    CACHE_TAGS.content,
    CACHE_TAGS.projects,
    CACHE_TAGS.profile,
    CACHE_TAGS.experience,
    CACHE_TAGS.skills,
    CACHE_TAGS.education,
    CACHE_TAGS.certifications,
    CACHE_TAGS.socialLinks,
    CACHE_TAGS.settings,
    CACHE_TAGS.resume,
  ],
});

export async function getSiteContent(): Promise<SiteContent> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return localContent;
  }
  return getCachedSiteContent();
}

export function mediaUrl(path: string) {
  return `/media/${path.split("/").map(encodeURIComponent).join("/")}`;
}

export function credentialUrl(path: string) {
  return `/credentials/${path.split("/").map(encodeURIComponent).join("/")}`;
}
