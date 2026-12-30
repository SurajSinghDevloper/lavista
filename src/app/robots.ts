import type { MetadataRoute } from "next";
import { connection } from "next/server";

/** Search engines may read the public website; the ERP, its API and print pages are off limits. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection(); // APP_URL is only known when the server runs (not while the app is built)
  const base = (process.env.APP_URL || "https://www.lavistavivere.in").replace(/\/+$/, "");
  return {
    rules: { userAgent: "*", allow: ["/", "/about", "/services", "/why-us", "/process", "/portfolio", "/contact", "/media/"], disallow: ["/api/", "/print/", "/login"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
