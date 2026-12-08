import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { FloatingNav } from "@/components/floating-nav";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { SiteFooter } from "@/components/site-footer";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import { getProfile, getSkillCategories } from "@/lib/content";
import { getTechIcon, TechChip } from "@/lib/tech-icons";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Skills",
  description: "Technical skills across data science, machine learning, computer vision and software engineering.",
};

export default function SkillsPage() {
  const profile = getProfile();
  const categories = getSkillCategories();

  return (
    <div className="site-shell">
      <FloatingNav />
      <main id="main-content">
        <section className="interior-hero container">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            <Wrench size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Skills</span>
          </p>
          <h1>
            Tools I work <span>with.</span>
          </h1>
          <p>Technical tools and practices across analytics, AI, computer vision, and software development.</p>
        </section>
        <section className="content-section">
          <div className="container">
            <Stagger className="skills-bento">
              {categories.map((group) => {
                const GroupIcon = getTechIcon(group.items[0] || group.category);
                return (
                  <StaggerItem key={group.category}>
                    <Card className="skill-group-card">
                      <div className="skill-group-head">
                        <IconBadge icon={GroupIcon} size={18} tone="accent" />
                        <div>
                          <h2>{group.category}</h2>
                          <span>{group.items.length} tools</span>
                        </div>
                      </div>
                      <div className="skill-pills">
                        {group.items.map((skill) => (
                          <TechChip key={skill} name={skill} />
                        ))}
                      </div>
                    </Card>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      </main>
      <SiteFooter name={profile.name} email={profile.email} socialLinks={profile.socialLinks} />
    </div>
  );
}
