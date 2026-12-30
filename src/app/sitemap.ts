import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { FEATURES, SERVICES, featureHref, serviceHref } from "@/components/site/content";
import { getPublishedProjects } from "@/server/resources/website";

/** Public pages + every published project (read when requested, never at build time). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = (process.env.APP_URL || "https://www.lavistavivere.in").replace(/\/+$/, "");
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/portfolio`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/services`, changeFrequency: "monthly", priority: 0.9 },
    ...SERVICES.map((s) => ({ url: `${base}${serviceHref(s.slug)}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${base}/process`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${base}/why-us`, changeFrequency: "yearly", priority: 0.7 },
    ...FEATURES.map((f) => ({ url: `${base}${featureHref(f.slug)}`, changeFrequency: "yearly" as const, priority: 0.6 })),
    { url: `${base}/about`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.8 },
  ];
  const projects = await getPublishedProjects().catch(() => []);
  return [...pages, ...projects.map((p) => ({ url: `${base}/portfolio/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.6 }))];
}
