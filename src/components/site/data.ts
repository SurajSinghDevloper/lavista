import "server-only";
import { connection } from "next/server";
import { getProjectBySlug, getPublicSite, getPublishedProjects, type PublicProject, type PublicSite } from "@/server/resources/website";

/*
 * Website data is read when a visitor opens the page (never while the app is being built – the database
 * isn't there then). If the database can't be reached the pages still show, just without those parts.
 */
const FALLBACK: PublicSite = { company: { name: "LA-VISTA" }, site: {} };

export async function siteData(): Promise<PublicSite> {
  await connection();
  return getPublicSite().catch(() => FALLBACK);
}

export async function projectsData(): Promise<PublicProject[]> {
  await connection();
  return getPublishedProjects().catch(() => []);
}

export async function projectData(slug: string): Promise<PublicProject | null> {
  await connection();
  return getProjectBySlug(slug).catch(() => null);
}

/** Photo of a published project: thumb ≈ 480px, md ≈ 1000px, full ≈ 1800px (all WebP). */
export const mediaUrl = (id: string, size: "thumb" | "md" | "full" = "full") => `/media/${id}${size === "full" ? "" : `?s=${size}`}`;

/** First number of "98765 43210 / 91234 56789" as a tel: link. */
export function telHref(phone?: string) {
  const first = phone?.split(/[,/]| or /i)[0]?.replace(/[^\d+]/g, "");
  return first && first.replace(/\D/g, "").length >= 8 ? `tel:${first}` : null;
}

/** WhatsApp chat link; a 10-digit number is taken as Indian (+91). */
export function whatsappHref(num?: string, text = "Hello! I'd like to talk about interiors for my space.") {
  let d = (num ?? "").replace(/\D/g, "");
  if (d.length === 10) d = `91${d}`;
  return d.length >= 11 ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : null;
}

export const fullAddress = (c: PublicSite["company"]) => [c.address, c.city, c.state].filter((x) => x && x.trim()).join(", ");
