import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Quote } from "lucide-react";
import { Suspense } from "react";
import { PORTFOLIO_CATEGORIES, WORK_SCOPES, labelOf } from "@/lib/constants";
import { scopeHref } from "@/components/site/content";
import { mediaUrl, projectData, projectsData } from "@/components/site/data";
import { IMG } from "@/components/site/images";
import { Gallery, ProjectCard } from "@/components/site/projects";
import { Container, CtaBand, Eyebrow, PageHero, SectionTitle } from "@/components/site/ui";

export async function generateMetadata({ params }: PageProps<"/portfolio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await projectData(slug);
  if (!p) return { title: "Project not found", robots: { index: false } };
  const description = p.summary || [p.propertyType, p.area, p.location].filter(Boolean).join(" · ") || `An interior project by LA-VISTA Interiors.`;
  return {
    title: p.title,
    description,
    alternates: { canonical: `/portfolio/${p.slug}` },
    openGraph: { title: p.title, description, images: p.cover ? [{ url: mediaUrl(p.cover), alt: p.title }] : undefined },
  };
}

function DetailSkeleton() {
  return (
    <div>
      <div className="h-[62svh] animate-pulse bg-stone-800" />
      <Container className="py-20">
        <div className="h-8 w-1/3 animate-pulse rounded bg-stone-200" />
      </Container>
    </div>
  );
}

async function Detail({ params }: { params: PageProps<"/portfolio/[slug]">["params"] }) {
  const { slug } = await params;
  const p = await projectData(slug);
  if (!p) notFound();
  const others = (await projectsData()).filter((x) => x.id !== p.id).slice(0, 3);
  const facts = [
    { label: "Property", value: p.propertyType },
    { label: "Area", value: p.area },
    { label: "Location", value: p.location },
    { label: "Completed", value: p.year ? String(p.year) : undefined },
  ].filter((f) => f.value);
  const gallery = p.images.length ? p.images : p.cover ? [p.cover] : [];

  return (
    <>
      <PageHero image={p.cover ? mediaUrl(p.cover) : IMG.turnkey} eyebrow={labelOf(PORTFOLIO_CATEGORIES, p.category)} title={p.title} intro={p.summary}>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-white/80">
          <Link href="/portfolio" className="inline-flex items-center gap-2 hover:text-white">
            <ArrowLeft className="size-4" /> All projects
          </Link>
          {p.category !== "other" && (
            <Link href={`/portfolio?category=${p.category}`} className="hover:text-white">
              More {labelOf(PORTFOLIO_CATEGORIES, p.category).toLowerCase()} →
            </Link>
          )}
        </div>
      </PageHero>

      {facts.length > 0 && (
        <section className="border-b border-stone-200 bg-white">
          <Container>
            <dl className="grid grid-cols-2 divide-stone-200 sm:grid-cols-4 sm:divide-x">
              {facts.map((f) => (
                <div key={f.label} className="py-7 sm:px-6 sm:first:pl-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">{f.label}</dt>
                  <dd className="mt-2 font-display text-2xl font-semibold text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>
      )}

      {(p.description || p.scope.length > 0) && (
        <section className="py-20 sm:py-24">
          <Container className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Eyebrow>The project</Eyebrow>
              <div className="reveal mt-6 whitespace-pre-line text-lg leading-relaxed text-stone-700">{p.description || p.summary}</div>
            </div>
            {p.scope.length > 0 && (
              <aside className="reveal lg:col-span-4">
                <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-stone-100">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">What we did</h2>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {p.scope.map((s) => (
                      <li key={s}>
                        <Link href={scopeHref(s)} className="block rounded-full bg-brand-50 px-4 py-2 text-sm font-medium text-brand-800 ring-1 ring-brand-100 transition hover:bg-brand-500 hover:text-white">
                          {labelOf(WORK_SCOPES, s)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            )}
          </Container>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="pb-20 sm:pb-28">
          <Container>
            <div className="mb-10 flex items-end justify-between">
              <SectionTitle eyebrow="Gallery" title="Take a look around" />
              <p className="hidden text-sm text-stone-500 sm:block">{gallery.length} photos · tap to enlarge</p>
            </div>
            <Gallery images={gallery} title={p.title} />
          </Container>
        </section>
      )}

      {p.testimonial && (
        <section className="bg-ink py-20 sm:py-28">
          <Container className="max-w-4xl text-center">
            <Quote className="mx-auto size-10 text-brand-400" />
            <blockquote className="reveal mt-8 font-display text-3xl leading-snug text-white sm:text-4xl">“{p.testimonial}”</blockquote>
            {p.clientName && <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">{p.clientName}</p>}
          </Container>
        </section>
      )}

      {others.length > 0 && (
        <section className="py-20 sm:py-28">
          <Container>
            <SectionTitle eyebrow="More work" title="Other projects" />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {others.map((o) => (
                <ProjectCard key={o.id} p={o} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <CtaBand title="Want a home like this? Let's talk." />
    </>
  );
}

export default function ProjectPage({ params }: PageProps<"/portfolio/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Detail params={params} />
    </Suspense>
  );
}
