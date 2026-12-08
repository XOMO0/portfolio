import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { NextResponse } from "next/server";
import { getProfile } from "@/lib/content";

export function GET(request: Request) {
  const profile = getProfile();
  if (profile.resumePdf) {
    const clean = profile.resumePdf.replace(/^\/+/, "");
    const fullPath = join(resolve(process.cwd(), "public"), clean);
    if (existsSync(fullPath)) {
      return NextResponse.redirect(new URL(profile.resumePdf, request.url));
    }
  }
  return NextResponse.redirect(new URL("/resume?download=1", request.url));
}
