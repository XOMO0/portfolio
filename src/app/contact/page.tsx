import type { Metadata } from "next";
import { ArrowUpRight, BriefcaseBusiness, Code2, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { FloatingNav } from "@/components/floating-nav";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import { getSiteContent } from "@/lib/content";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Monish Tembhurne about software, data science and AI projects.",
};

export default async function ContactPage() {
  const { profile, socialLinks } = await getSiteContent();
  return (
    <div className="site-shell">
      <FloatingNav />
      <main id="main-content">
        <section className="interior-hero container">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            <Mail size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Contact</span>
          </p>
          <h1>
            Let&apos;s build something <span>meaningful.</span>
          </h1>
          <p>Have an interesting problem or a project in mind? I&apos;d be glad to hear about it.</p>
        </section>
        <section className="content-section">
          <div className="container contact-page-grid">
            <Reveal>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>Reach out</span>
              </p>
              <div className="contact-cards">
                {profile.email ? (
                  <a href={`mailto:${profile.email}`} className="contact-method-card">
                    <IconBadge icon={Mail} size={17} tone="accent" />
                    <div>
                      <span>Email</span>
                      <strong>{profile.email}</strong>
                    </div>
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                ) : null}
                {socialLinks.slice(0, 4).map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-method-card"
                  >
                    <IconBadge
                      icon={item.label.toLowerCase().includes("github") ? Code2 : BriefcaseBusiness}
                      size={17}
                      tone="blue"
                    />
                    <div>
                      <span>{item.label}</span>
                      <strong>Connect on {item.label}</strong>
                    </div>
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                ))}
                {profile.location ? (
                  <div className="contact-method-card">
                    <IconBadge icon={MapPin} size={17} tone="neutral" />
                    <div>
                      <span>Location</span>
                      <strong>{profile.location}</strong>
                    </div>
                  </div>
                ) : null}
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <Card className="contact-form-card">
                <ContactForm configured={isSupabaseConfigured()} email={profile.email} />
              </Card>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter name={profile.name} email={profile.email} socialLinks={socialLinks} />
    </div>
  );
}
