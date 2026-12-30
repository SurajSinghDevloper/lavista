import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";
import { ServiceCard } from "@/components/site/cards";
import { FEATURES, STEPS, featureHref, findService, stepHref } from "@/components/site/content";
import { Arrow, Container, CtaBand, LinkButton, PageHero, Pillars, SectionTitle } from "@/components/site/ui";

const find = (slug: string) => FEATURES.find((f) => f.slug === slug);

export const generateStaticParams = () => FEATURES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/why-us/[slug]">): Promise<Metadata> {
  const f = find((await params).slug);
  if (!f) return { title: "Page not found", robots: { index: false } };
  return { title: f.title, description: f.intro, alternates: { canonical: featureHref(f.slug) } };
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

// The URL (params) is read inside <Suspense> so the page shell is the same for every
// link — Next.js 16 needs this for instant navigation (see portfolio/[slug]).
export default function FeaturePage({ params }: PageProps<"/why-us/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Feature params={params} />
    </Suspense>
  );
}

async function Feature({ params }: Pick<PageProps<"/why-us/[slug]">, "params">) {
  const f = find((await params).slug);
  if (!f) notFound();
  const step = STEPS.find((s) => s.id === f.step);
  const services = f.services.map(findService).filter((s) => s !== undefined);

  return (
    <>
      <PageHero image={f.img} eyebrow={f.title} title={f.headline} intro={f.intro}>
        <Link href="/why-us" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white">
          <ArrowLeft className="size-4" /> Why LA-VISTA
        </Link>
      </PageHero>

      <section className="py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow="How it works" title={f.title} />
            <div className="reveal mt-6 space-y-5 text-base leading-relaxed text-stone-600 sm:text-lg">
              {f.about.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            {step && (
              <div className="reveal mt-9">
                <LinkButton href={stepHref(step.id)} tone="dark">
                  See this step: {step.title} <Arrow />
                </LinkButton>
              </div>
            )}
          </div>
          <dl className="reveal divide-y divide-stone-100 self-start rounded-3xl bg-white px-8 py-4 shadow-sm ring-1 ring-stone-100">
            {f.points.map((p) => (
              <div key={p.title} className="py-6">
                <dt className="font-display text-2xl font-semibold text-ink">{p.title}</dt>
                <dd className="mt-1.5 text-stone-600">{p.text}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle eyebrow="Where it matters" title="Spaces we design" />
            <LinkButton href="/services" tone="outline">
              All services <Arrow />
            </LinkButton>
          </div>
          <div className="stagger mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <ServiceCard key={s.slug} s={s} />
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container>
          <SectionTitle eyebrow="Why LA-VISTA" title="More reasons to choose us" />
          <Pillars className="mt-12" except={f.slug} />
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
