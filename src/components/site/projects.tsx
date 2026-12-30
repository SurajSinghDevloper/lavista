"use client";

/* eslint-disable @next/next/no-img-element -- project photos are already resized WebP from /media */
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, Images, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { PORTFOLIO_CATEGORIES, labelOf } from "@/lib/constants";

export type CardProject = { id: string; slug: string; title: string; category: string; location?: string; propertyType?: string; area?: string; cover?: string; images: string[] };

const media = (id: string, size?: "thumb" | "md") => `/media/${id}${size ? `?s=${size}` : ""}`;

export function ProjectCard({ p, large, priority }: { p: CardProject; large?: boolean; priority?: boolean }) {
  const facts = [p.propertyType, p.area, p.location].filter(Boolean).join(" · ");
  return (
    <Link href={`/portfolio/${p.slug}`} className="group block">
      <div className={clsx("relative overflow-hidden rounded-2xl bg-stone-200", large ? "aspect-[4/5] sm:aspect-[5/6]" : "aspect-[4/5]")}>
        {p.cover ? (
          <img src={media(p.cover, "md")} alt={p.title} loading={priority ? "eager" : "lazy"} decoding="async" className="size-full object-cover transition duration-[1200ms] ease-out group-hover:scale-105" />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-brand-100 via-stone-100 to-brand-50">
            <span className="font-display text-6xl font-semibold text-brand-300">{p.title.charAt(0)}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-80 transition duration-500 group-hover:opacity-100" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink backdrop-blur">{labelOf(PORTFOLIO_CATEGORIES, p.category)}</span>
        <span className="absolute right-4 top-4 flex size-10 translate-y-2 items-center justify-center rounded-full bg-white text-ink opacity-0 shadow-lg transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-5" />
        </span>
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <h3 className="font-display text-2xl font-semibold leading-tight text-white sm:text-[28px]">{p.title}</h3>
          {facts && <p className="mt-1.5 text-sm text-stone-200">{facts}</p>}
          {p.images.length > 1 && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-stone-300">
              <Images className="size-3.5" /> {p.images.length} photos
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

/** Projects page: category chips + grid (filtering happens in the browser – the list is small). */
export function ProjectsGrid({ projects, initial = "" }: { projects: CardProject[]; initial?: string }) {
  const [cat, setCat] = useState(initial);
  const used = PORTFOLIO_CATEGORIES.filter((c) => projects.some((p) => p.category === c.value));
  const shown = cat ? projects.filter((p) => p.category === cat) : projects;
  return (
    <div>
      {used.length > 1 && (
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {[{ value: "", label: "All projects" }, ...used].map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCat(c.value)}
              className={clsx(
                "rounded-full border px-5 py-2.5 text-sm font-medium transition",
                cat === c.value ? "border-ink bg-ink text-white" : "border-stone-300 bg-white text-stone-600 hover:border-ink hover:text-ink"
              )}
            >
              {c.label}
              <span className={clsx("ml-2 text-xs", cat === c.value ? "text-stone-400" : "text-stone-400")}>{c.value ? projects.filter((p) => p.category === c.value).length : projects.length}</span>
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {shown.map((p, i) => (
          <div key={p.id} className={clsx(i % 3 === 1 && "lg:translate-y-12")}>
            <ProjectCard p={p} priority={i < 3} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Project photos: a tidy grid; tap one to see it full screen (← → to move, Esc to close). */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [at, setAt] = useState<number | null>(null);
  const close = useCallback(() => setAt(null), []);
  const move = useCallback((d: number) => setAt((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    if (at === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [at, close, move]);

  if (!images.length) return null;
  return (
    <>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {images.map((id, i) => (
          <button key={id} type="button" onClick={() => setAt(i)} className="group relative block w-full overflow-hidden rounded-xl bg-stone-200" aria-label={`Open photo ${i + 1} of ${images.length}`}>
            <img src={media(id, "md")} alt={`${title} – photo ${i + 1}`} loading={i < 3 ? "eager" : "lazy"} decoding="async" className="w-full transition duration-700 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/25 group-hover:opacity-100">
              <Expand className="size-7 text-white" />
            </span>
          </button>
        ))}
      </div>

      {at !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95" role="dialog" aria-modal="true" aria-label={`${title} photos`} onClick={close}>
          <img src={media(images[at])} alt={`${title} – photo ${at + 1}`} className="max-h-[88vh] max-w-[92vw] rounded-lg object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
          <p className="absolute left-1/2 top-5 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-white backdrop-blur">
            {at + 1} / {images.length}
          </p>
          <button type="button" onClick={close} className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close">
            <X className="size-6" />
          </button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={(e) => (e.stopPropagation(), move(-1))} className="absolute left-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-6" aria-label="Previous photo">
                <ChevronLeft className="size-7" />
              </button>
              <button type="button" onClick={(e) => (e.stopPropagation(), move(1))} className="absolute right-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-6" aria-label="Next photo">
                <ChevronRight className="size-7" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
