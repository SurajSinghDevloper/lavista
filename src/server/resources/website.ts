/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * The public website (home, about, projects, contact).
 *
 * - Projects shown on the website ("portfolio") and the website's links/contact extras are managed in the ERP → Website.
 * - Public pages read them through getPublicSite() / getPublishedProjects() – a short in-memory cache keeps
 *   the database out of every page view; any change in the ERP clears it at once.
 * - The contact form creates a lead (source "Website") through the same path as other incoming enquiries.
 * - Photos of published projects (and the company logo) are served without login from /media/<file id>.
 */
import "server-only";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { PORTFOLIO_CATEGORIES, values } from "@/lib/constants";
import { crud } from "../crud";
import { connectDB } from "../db";
import { api, assertSameOrigin, badRequest, parseBody, publicApi, tooMany } from "../http";
import { FileModel, Portfolio } from "../models";
import { dbRateLimit } from "../rate-limit";
import { audit } from "../services/core";
import { getSetting, setSetting } from "../services/settings";
import { createThumbnail, createWebImage, extensionOf, fileStream, readFileBytes, THUMBNAIL_EXT } from "../storage";
import { zBool, zNum, zOptEnum, zRef, zRefs, zStr, zText } from "../validators";
import { ingestLead } from "./integrations";

/* ------------------------------- Public cache ----------------------------- */
const TTL_MS = 60_000;
type CacheStore = { site: { at: number; data: PublicSite } | null; projects: { at: number; rows: PublicProject[] } | null };
// Kept on globalThis: Next bundles API routes and pages separately, each with its own copy of this module,
// and a change saved through the API must clear the copy the pages read from.
const g = globalThis as typeof globalThis & { __lvWebsiteCache?: CacheStore };
const store: CacheStore = (g.__lvWebsiteCache ??= { site: null, projects: null });
/** Called after every change made in the ERP, so the website shows it straight away. */
function bust() {
  store.site = null;
  store.projects = null;
}

/* -------------------------------- Projects -------------------------------- */
const slugBase = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "project";

async function uniqueSlug(title: string) {
  const base = slugBase(title);
  for (let n = 1; n < 200; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await Portfolio.exists({ slug }))) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

/** Only photos can go on the website; the cover is always one of the project's photos. */
async function checkImages(data: any, existing: any) {
  if (data.images) {
    const ids = [...new Set<string>(data.images.map(String))];
    if (ids.length > 60) throw badRequest("Keep it to 60 photos or fewer per project.");
    const files = await FileModel.find({ _id: { $in: ids } }).select("mimeType").lean<{ mimeType: string }[]>();
    if (files.length !== ids.length || files.some((f) => !String(f.mimeType).startsWith("image/"))) {
      throw badRequest("Only photos (JPG, PNG or WebP) can be shown on the website.");
    }
    data.images = ids;
  }
  const images: string[] = (data.images ?? existing?.images ?? []).map(String);
  const cover = data.coverImage !== undefined ? data.coverImage : existing?.coverImage;
  if (!cover || !images.includes(String(cover))) data.coverImage = images[0] ?? null;
}

const portfolioBase = {
  title: zStr(150),
  category: zOptEnum(values(PORTFOLIO_CATEGORIES)),
  location: zText(120),
  propertyType: zText(80),
  area: zText(40),
  year: zNum,
  summary: zText(400),
  description: zText(8000),
  scope: z.array(z.string().trim().max(50)).max(30).optional(),
  coverImage: zRef,
  images: zRefs,
  clientName: zText(120),
  testimonial: zText(1500),
  featured: zBool,
  published: zBool,
  sortOrder: zNum,
};

export const portfolio = crud({
  model: Portfolio,
  resource: "website",
  entity: "Website project",
  createSchema: z.object(portfolioBase),
  updateSchema: z.object(portfolioBase).partial(),
  search: ["title", "location", "propertyType"],
  filters: { category: "list", published: "bool", featured: "bool" },
  sortable: ["createdAt", "title", "sortOrder", "year"],
  defaultSort: "-createdAt",
  populate: [
    { path: "coverImage", select: "originalName mimeType size" },
    { path: "images", select: "originalName mimeType size" },
  ],
  ownerField: "createdBy",
  label: (d) => d.title,
  beforeCreate: async (data) => {
    await checkImages(data, null);
    data.slug = await uniqueSlug(data.title);
    return data;
  },
  afterCreate: (doc) => {
    bust();
    warmImages(doc.images);
  },
  beforeUpdate: async (data, existing) => {
    await checkImages(data, existing);
    return data;
  },
  afterUpdate: (doc) => {
    bust();
    warmImages(doc.images);
  },
  afterDelete: () => bust(),
});

/* ------------------------------- Site details ----------------------------- */
const WEBSITE_KEY = "website";
const httpUrl = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z
    .string()
    .trim()
    .max(300)
    .refine((v) => /^https:\/\/[^\s]+$/i.test(v), "Paste the full link, starting with https://")
    .optional()
);
const websiteSchema = z.object({
  whatsapp: z.string().trim().max(20).regex(/^[+\d\s()-]*$/, "Use only digits, e.g. +91 98765 43210").optional(),
  instagram: httpUrl,
  facebook: httpUrl,
  youtube: httpUrl,
  mapUrl: httpUrl,
  hours: z.string().trim().max(120).optional(),
  areas: z.string().trim().max(200).optional(),
  yearsExperience: z.preprocess((v) => (v === "" ? null : v), z.coerce.number().int().min(0).max(100).nullable().optional()),
  projectsDone: z.preprocess((v) => (v === "" ? null : v), z.coerce.number().int().min(0).max(100_000).nullable().optional()),
});
export type WebsiteSettings = z.infer<typeof websiteSchema>;

export const getWebsiteSettings = api({ perm: "website:read" }, async () => (await getSetting<WebsiteSettings>(WEBSITE_KEY)) ?? {});

export const putWebsiteSettings = api({ perm: "website:write" }, async ({ req, user, ip }) => {
  const value = await parseBody(req, websiteSchema);
  await setSetting(WEBSITE_KEY, value, user.id);
  await audit(user, "update", "Setting", null, "Updated website details", { ip });
  bust();
  return value;
});

/* ------------------------------ Public reading ---------------------------- */
export type PublicSite = {
  company: { name: string; tagline?: string; address?: string; city?: string; state?: string; phone?: string; email?: string; logo?: string | null };
  site: WebsiteSettings;
};
export type PublicProject = {
  id: string;
  slug: string;
  title: string;
  category: string;
  location?: string;
  propertyType?: string;
  area?: string;
  year?: number;
  summary?: string;
  description?: string;
  scope: string[];
  cover?: string;
  images: string[];
  clientName?: string;
  testimonial?: string;
  featured: boolean;
};

export async function getPublicSite(): Promise<PublicSite> {
  if (store.site && Date.now() - store.site.at < TTL_MS) return store.site.data;
  await connectDB();
  const [c, site] = await Promise.all([getSetting<any>("company"), getSetting<WebsiteSettings>(WEBSITE_KEY)]);
  const data: PublicSite = {
    // only what a visitor should see – no GSTIN / PAN / bank details
    company: { name: c?.name || "LA-VISTA", tagline: c?.tagline, address: c?.address, city: c?.city, state: c?.state, phone: c?.phone, email: c?.email, logo: c?.logo ?? null },
    site: site ?? {},
  };
  store.site = { at: Date.now(), data };
  return data;
}

export async function getPublishedProjects(): Promise<PublicProject[]> {
  if (store.projects && Date.now() - store.projects.at < TTL_MS) return store.projects.rows;
  await connectDB();
  const docs = await Portfolio.find({ published: true }).sort({ sortOrder: 1, createdAt: -1 }).limit(300).lean<any[]>();
  const rows: PublicProject[] = docs.map((d) => ({
    id: String(d._id),
    slug: d.slug,
    title: d.title,
    category: d.category ?? "other",
    location: d.location || undefined,
    propertyType: d.propertyType || undefined,
    area: d.area || undefined,
    year: d.year ?? undefined,
    summary: d.summary || undefined,
    description: d.description || undefined,
    scope: d.scope ?? [],
    cover: d.coverImage ? String(d.coverImage) : d.images?.[0] ? String(d.images[0]) : undefined,
    images: (d.images ?? []).map(String),
    clientName: d.clientName || undefined,
    testimonial: d.testimonial || undefined,
    featured: !!d.featured,
  }));
  store.projects = { at: Date.now(), rows };
  return rows;
}

export async function getProjectBySlug(slug: string) {
  return (await getPublishedProjects()).find((p) => p.slug === slug) ?? null;
}

/* ------------------------------ Public photos ----------------------------- */
/** GET /media/<id>?s=thumb|md – photos of published projects and the company logo, without login. */
type Size = "thumb" | "md" | "full";
const SIZE_FIELD = { thumb: "thumbKey", md: "mdKey", full: "webKey" } as const;

// Sizes being made right now (shared across bundles, like the cache), so a visitor's first view and the
// background job after a save don't both make the same copy.
const media = globalThis as typeof globalThis & { __lvMediaInflight?: Map<string, Promise<string | null>> };
const inflight = (media.__lvMediaInflight ??= new Map());

/** The storage key of a resized WebP copy of an image file, made (and saved) the first time it is needed. */
async function ensureSize(f: any, size: Size): Promise<string | null> {
  if (!THUMBNAIL_EXT.has(extensionOf(f.storageKey))) return null;
  const field = SIZE_FIELD[size];
  if (f[field]) return f[field];
  const k = `${f._id}:${size}`;
  let job = inflight.get(k);
  if (!job) {
    job = (async () => {
      const fresh = await FileModel.findById(f._id).select(field).lean<any>();
      if (fresh?.[field]) return fresh[field] as string;
      const bytes = await readFileBytes(f.storageKey).catch(() => null);
      const made = bytes ? await (size === "thumb" ? createThumbnail(bytes) : createWebImage(bytes, size)) : null;
      if (made) await FileModel.updateOne({ _id: f._id }, { $set: { [field]: made } });
      return made;
    })().finally(() => inflight.delete(k));
    inflight.set(k, job);
  }
  const key = await job;
  if (key) f[field] = key;
  return key ?? null;
}

/** After a project is saved, make the website sizes of its photos in the background, so the first visitor doesn't wait. */
function warmImages(ids: unknown[] | undefined) {
  const list = (ids ?? []).map(String).filter((x) => /^[a-f0-9]{24}$/i.test(x));
  if (!list.length) return;
  void (async () => {
    for (const id of list) {
      const f = await FileModel.findById(id).lean<any>();
      if (!f || !String(f.mimeType).startsWith("image/")) continue;
      await ensureSize(f, "md");
      await ensureSize(f, "full");
    }
  })().catch((e) => console.warn("[website] could not prepare photos:", e?.message ?? e));
}

export async function serveMedia(req: NextRequest, id: string) {
  const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!/^[a-f0-9]{24}$/i.test(id)) return notFound();
  try {
    const [site, projects] = await Promise.all([getPublicSite(), getPublishedProjects()]);
    const allowed = site.company.logo === id || projects.some((p) => p.cover === id || p.images.includes(id));
    if (!allowed) return notFound();
    const f = await FileModel.findById(id).lean<any>();
    if (!f || !String(f.mimeType).startsWith("image/")) return notFound();
    const s = req.nextUrl.searchParams.get("s");
    const size: Size = s === "thumb" || s === "md" ? s : "full";
    let key: string = f.storageKey;
    let mime: string = f.mimeType;
    const made = await ensureSize(f, size);
    if (made) {
      key = made;
      mime = "image/webp";
    }
    const { stream, size: length } = await fileStream(key);
    return new Response(stream, {
      headers: {
        "Content-Type": mime,
        "Content-Length": String(length),
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch {
    return notFound();
  }
}

/* ------------------------------ Contact form ------------------------------ */
const enquiryBody = z.object({
  name: z.string().trim().min(2, "Please tell us your name").max(120),
  phone: z
    .string()
    .trim()
    .min(8, "Please enter a valid phone number")
    .max(20)
    .regex(/^[+\d\s()-]+$/, "Please enter a valid phone number"),
  email: z.preprocess((v) => (v === "" ? undefined : v), z.email("Please enter a valid email").max(200).optional()),
  city: z.string().trim().max(100).optional(),
  propertyType: z.string().trim().max(50).optional(),
  budget: z.string().trim().max(60).optional(),
  message: z.string().trim().max(3000).optional(),
  page: z.string().trim().max(200).optional(),
  /** Hidden field: people never see or fill it, spam bots do. */
  website: z.string().max(300).optional(),
});

/** POST /api/v1/public/enquiry – the website's contact form. Becomes a lead with source "Website". */
export const websiteEnquiry = publicApi(async ({ req, ip }) => {
  assertSameOrigin(req);
  const b = await parseBody(req, enquiryBody);
  if (b.website) return { received: true }; // a bot – pretend it worked, save nothing
  if (!(await dbRateLimit(`enquiry:${ip}`, 5, 60 * 60))) {
    throw tooMany("You have already sent us a few messages. Please call us, or try again in an hour.");
  }
  const message = [b.message, b.budget ? `Budget: ${b.budget}` : ""].filter(Boolean).join("\n");
  await ingestLead({
    name: b.name,
    phone: b.phone,
    email: b.email,
    city: b.city,
    message: message || undefined,
    propertyType: b.propertyType,
    source: "website",
    sourceDetails: `Website contact form${b.page ? ` – ${b.page}` : ""}`,
  });
  return { received: true };
});
