"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { BookOpen, BriefcaseBusiness, ChartNoAxesCombined, CircleUserRound, FileImage, FileText, FolderKanban, GraduationCap, LayoutDashboard, Mail, Settings2, Wrench } from "lucide-react";

const items = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Profile & About", href: "/admin/profile", icon: CircleUserRound },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Media library", href: "/admin/media", icon: FileImage },
  { label: "Skills", href: "/admin/skills", icon: Wrench },
  { label: "Experience", href: "/admin/experience", icon: BriefcaseBusiness },
  { label: "Education", href: "/admin/education", icon: GraduationCap },
  { label: "Certifications", href: "/admin/certifications", icon: BookOpen },
  { label: "Resume", href: "/admin/resume", icon: FileText },
  { label: "Social links", href: "/admin/social-links", icon: ChartNoAxesCombined },
  { label: "Contact enquiries", href: "/admin/messages", icon: Mail },
  { label: "Site settings", href: "/admin/settings", icon: Settings2 },
];

export function AdminNav() {
  const pathname = usePathname();
  return <nav className="admin-nav">{items.map(({ label, href, icon: Icon }) => <Link href={href} key={href} className={pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`)) ? "admin-nav-active" : ""}><Icon size={16} strokeWidth={1.7} /><span>{label}</span></Link>)}</nav>;
}
