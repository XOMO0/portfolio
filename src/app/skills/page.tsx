import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { FloatingNav } from "@/components/floating-nav";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { SiteFooter } from "@/components/site-footer";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import { getSiteContent } from "@/lib/content";
import { getTechIcon, TechChip } from "@/lib/tech-icons";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Skills",
  description: "Technical skills across data science, machine learning, computer vision and software engineering.",
};

export default async function SkillsPage() {
  const { skills, profile, socialLinks } = await getSiteContent();
  const groups = [...new Set(skills.map((skill) => skill.category))];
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
          <p>Technical tools and practices from my work across analytics, AI and software development.</p>
        </section>
        <section className="content-section">
          <div className="container">
            <Stagger className="skills-bento">
              {groups.map((group) => {
                const groupSkills = skills.filter((skill) => skill.category === group);
                const GroupIcon = getTechIcon(groupSkills[0]?.name || group);
                return (
                  <StaggerItem key={group}>
                    <Card className="skill-group-card">
                      <div className="skill-group-head">
                        <IconBadge icon={GroupIcon} size={18} tone="accent" />
                        <div>
                          <h2>{group}</h2>
                          <span>{groupSkills.length} tools</span>
                        </div>
                      </div>
                      <div className="skill-pills">
                        {groupSkills.map((skill) => (
                          <TechChip key={skill.id} name={skill.name} />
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
      <SiteFooter name={profile.name} email={profile.email} socialLinks={socialLinks} />
    </div>
  );
}
