import type { Metadata } from "next";
import { ArrowUpRight, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { FloatingNav } from "@/components/floating-nav";
import { Reveal } from "@/components/reveal";
import { getSiteContent } from "@/lib/content";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const revalidate = 3600;

export const metadata: Metadata = { title: "Contact | Monish Tembhurne", description: "Get in touch with Monish Tembhurne about software, data science and AI projects." };

export default async function ContactPage() {
  const { profile, socialLinks } = await getSiteContent();
  return <main><FloatingNav /><section className="interior-hero container"><p className="eyebrow"><span className="eyebrow-line" />Contact</p><h1>Let&apos;s build something <span>meaningful.</span></h1><p>Have an interesting problem or a project in mind? I&apos;d be glad to hear about it.</p></section><section className="content-section"><div className="container contact-page-grid"><Reveal><p className="eyebrow"><span className="eyebrow-line" />Reach out</p><div className="contact-details contact-details-stack"><a href={`mailto:${profile.email}`}>{profile.email} <ArrowUpRight size={14} /></a>{socialLinks.slice(0, 4).map((item) => <a key={item.id} href={item.url} target="_blank" rel="noreferrer">{item.label} <ArrowUpRight size={14} /></a>)}<span><MapPin size={14} />{profile.location}</span></div></Reveal><Reveal delay={0.08}><ContactForm configured={isSupabaseConfigured()} email={profile.email} /></Reveal></div></section></main>;
}
