import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getSiteContent } from "@/lib/content";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    title: { default: content.siteTitle, template: `%s | ${content.profile.name}` },
    description: content.siteDescription,
    applicationName: `${content.profile.name} Portfolio`,
    openGraph: { title: content.siteTitle, description: content.siteDescription, type: "website" },
    twitter: { card: "summary_large_image", title: content.siteTitle, description: content.siteDescription },
  };
}

export const viewport: Viewport = { themeColor: "#090a0f", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
