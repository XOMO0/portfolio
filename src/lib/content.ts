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
  siteTitle: "Monish Tembhurne — Data Scientist & AI Developer",
  siteDescription: "Portfolio of Monish Tembhurne: computer vision pipelines, MLflow regression models, Power BI analytics, and offline-first desktop software.",
  profile: {
    name: "Monish Tembhurne",
    headline: "Data Scientist | AI Developer | Computer Vision Engineer",
    summary:
      "I build CPU-optimized computer vision systems, MLflow-tracked regression pipelines, Power BI dashboards, and offline-first software products.",
    location: "Pune, India",
    email: "official.monishtembhurne@gmail.com",
    linkedin: "https://www.linkedin.com/in/monish-tembhurne/",
    github: "",
    about:
      "Data Science graduate (B.Tech, 2025) with hands-on internship experience in computer vision, machine learning, and business intelligence.",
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
      description: "Engineered real-time face recognition and lightweight computer vision pipelines for CPU environments.",
      responsibilities: [
        "Built a real-time face recognition system using Python and OpenCV optimized for CPU deployment without dedicated GPUs.",
        "Developed lightweight computer vision pipelines covering face detection, embedding generation, and identity matching.",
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
      description: "Delivered business intelligence dashboards, regression comparisons, and reproducible ML tracking.",
      responsibilities: [
        "Built interactive Power BI dashboards with custom DAX measures from raw, unstructured operational data.",
        "Trained and benchmarked Linear Regression, Random Forest, and Gradient Boosting models on RMSE, MAE, and R².",
        "Tracked machine learning experiments, parameters, and evaluation metrics with MLflow for reproducibility.",
      ],
      technologies: ["Power BI", "DAX", "Scikit-learn", "MLflow"],
    },
  ],
  skills: [
    ["Languages & Data", "Python SQL Dart SQLite PostgreSQL"],
    ["Machine Learning & AI", "Scikit-learn MLflow Linear-Regression Random-Forest Gradient-Boosting"],
    ["Computer Vision", "OpenCV RetinaFace ArcFace Face-Recognition pgvector"],
    ["Analytics & BI", "Power-BI DAX Data-Modeling Exploratory-Data-Analysis Data-Visualization"],
    ["Software & Engineering", "Flutter Riverpod FastAPI Git GitHub-Actions CI/CD"],
  ].flatMap(([category, names]) =>
    names.split(" ").map((raw, index) => ({
      id: `${category}-${index}-${raw}`,
      category,
      name: raw.replace(/-/g, " "),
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
  projects: [
    {
      id: "dashe-pos",
      slug: "dashe-pos",
      title: "Dash POS",
      category: "Software Product",
      short_description: "Offline Windows desktop POS and inventory app built with Flutter and SQLite for small retail and kirana stores.",
      overview: "Designed and built an offline-first retail point-of-sale and inventory desktop application for small retail and kirana stores using Flutter, Dart, SQLite, and Riverpod.",
      problem_statement: "Small retail and kirana stores often operate with unreliable internet and need fast local billing, barcode lookup, and stock control without cloud lock-in.",
      objectives: [
        "Provide fast barcode-assisted checkout and product inventory management offline",
        "Package repeatable Windows desktop releases with automated CI/CD workflows",
      ],
      solution: "Engineered a local-first Flutter desktop application backed by embedded SQLite storage, Riverpod state management, multilingual UI support, and GitHub Actions release automation.",
      features: [
        "Billing and barcode scanner checkout workflow",
        "Fast product search and local SQLite inventory tracking",
        "Sales reporting dashboard with CSV export",
        "Offline licensing and four-language interface",
        "Automated Windows installer workflow via GitHub Actions",
      ],
      architecture: "Local-first Windows desktop client using Flutter and Riverpod for reactive state, SQLite for zero-latency local persistence, and GitHub Actions for CI/CD packaging.",
      implementation_details: null,
      challenges: "Structuring local database migrations and state isolation so offline billing, inventory updates, and CSV reporting remain consistent without network sync.",
      results: "Completed core offline billing, inventory, multilingual UI, and release automation workflows; verified licensing audit and automated test metrics are pending repository export.",
      github_url: null,
      live_demo_url: null,
      video_url: null,
      cover_url: null,
      featured: true,
      status: "published",
      technologies: ["Flutter", "Dart", "SQLite", "Riverpod", "GitHub Actions"],
      media: [],
    },
    {
      id: "face-recognition",
      slug: "face-recognition",
      title: "Face Recognition Attendance System",
      category: "Computer Vision",
      short_description: "CPU-optimized real-time face detection and vector-matching attendance system using Python, OpenCV, RetinaFace, and ArcFace.",
      overview: "Built a real-time face recognition and employee attendance pipeline engineered for standard CPU hardware using Python, OpenCV, RetinaFace, ArcFace, FastAPI, and pgvector.",
      problem_statement: "Manual attendance logs are slow to audit, while GPU-dependent vision models raise hardware costs for small teams.",
      objectives: [
        "Detect and match faces reliably on CPU hardware without dedicated GPUs",
        "Record structured check-in and check-out attendance events with vector search",
      ],
      solution: "Combined OpenCV frame capture with RetinaFace detection and ArcFace embedding generation, serving recognition requests through FastAPI and matching embeddings against PostgreSQL + pgvector.",
      features: [
        "CPU-oriented real-time face detection and recognition",
        "ArcFace embedding extraction and pgvector identity matching",
        "Employee check-in and check-out attendance workflow",
        "FastAPI inference backend paired with a Streamlit interface",
      ],
      architecture: "Video frames pass from OpenCV into RetinaFace for face localization and ArcFace for 512-d embeddings, queried via FastAPI against Supabase PostgreSQL + pgvector.",
      implementation_details: null,
      challenges: "Balancing frame throughput and recognition accuracy on CPU-only execution while keeping privacy and consent considerations central to storage.",
      results: "Delivered an end-to-end CPU-compatible detection, embedding, and attendance workflow; benchmark FPS and accuracy metrics can be published once recorded.",
      github_url: null,
      live_demo_url: null,
      video_url: null,
      cover_url: null,
      featured: true,
      status: "published",
      technologies: ["Python", "OpenCV", "RetinaFace", "ArcFace", "FastAPI", "PostgreSQL", "pgvector", "Streamlit"],
      media: [],
    },
    {
      id: "machine-learning",
      slug: "machine-learning",
      title: "MLflow Regression Benchmarking",
      category: "Machine Learning",
      short_description: "Reproducible regression pipeline comparing Linear Regression, Random Forest, and Gradient Boosting with MLflow tracking.",
      overview: "Built a structured regression modeling and experiment-tracking workflow during my Data Science internship using Python, Scikit-learn, and MLflow.",
      problem_statement: "Iterating on regression models across notebooks makes parameter changes, feature preprocessing, and metric comparisons hard to reproduce.",
      objectives: [
        "Standardize preprocessing and model benchmarking across linear and tree-based algorithms",
        "Track parameters, artifacts, and evaluation metrics consistently with MLflow",
      ],
      solution: "Implemented modular Scikit-learn training pipelines comparing Linear Regression, Random Forest, and Gradient Boosting across RMSE, MAE, and R² with MLflow experiment logging.",
      features: [
        "Reusable data preprocessing and train/validation splits",
        "Side-by-side comparison of Linear Regression, Random Forest, and Gradient Boosting",
        "Consistent evaluation on RMSE, MAE, and R²",
        "MLflow tracking for run reproducibility and artifact logging",
      ],
      architecture: "Modular Python training pipeline feeding Scikit-learn estimators and logging hyperparameters, evaluation metrics, and serialized models to MLflow.",
      implementation_details: null,
      challenges: "Ensuring identical preprocessing transformations and validation splits across model families so metric comparisons remain fair.",
      results: "Established a reproducible regression benchmarking setup with MLflow; dataset details and final RMSE/MAE/R² values can be attached from internship logs.",
      github_url: null,
      live_demo_url: null,
      video_url: null,
      cover_url: null,
      featured: true,
      status: "published",
      technologies: ["Python", "Scikit-learn", "MLflow", "SQL"],
      media: [],
    },
    {
      id: "power-bi-analytics",
      slug: "power-bi-analytics",
      title: "Power BI Analytics Dashboards",
      category: "Data Analytics",
      short_description: "Interactive Power BI dashboards and custom DAX models turning raw, unstructured data into visual business reports.",
      overview: "Created interactive analytical dashboards in Power BI with structured data models and custom DAX measures from raw, unstructured datasets.",
      problem_statement: "Raw, unnormalized operational exports require manual spreadsheet work before decision-makers can inspect trends or KPIs.",
      objectives: [
        "Clean and model raw unstructured records into a relational analytics schema",
        "Expose interactive KPI slicing through reusable DAX measures",
      ],
      solution: "Modeled cleaned source tables in Power BI, authored custom DAX measures for key metrics, and designed interactive report pages for stakeholder exploration.",
      features: [
        "Raw dataset cleaning and relational data modeling",
        "Custom DAX measures for KPI calculations",
        "Interactive visual reports and multi-dimensional filtering",
      ],
      architecture: "Structured Power BI semantic model transforming raw source tables into calculated DAX measures and interactive visual report pages.",
      implementation_details: null,
      challenges: "Normalizing inconsistent source columns and designing DAX measures that stay accurate under cross-filtering.",
      results: "Delivered interactive BI dashboards during internship work; sanitized dashboard screenshots and business KPIs can be uploaded in the CMS.",
      github_url: null,
      live_demo_url: null,
      video_url: null,
      cover_url: null,
      featured: false,
      status: "published",
      technologies: ["Power BI", "DAX", "SQL"],
      media: [],
    },
  ],
  resume: {
    headline: "Data Scientist | AI Developer | Computer Vision Engineer",
    summary:
      "Data Scientist and AI Developer with internship experience in computer vision, machine learning, and business intelligence. Builds CPU-optimized vision pipelines, reproducible ML workflows, and offline-first software products.",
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
