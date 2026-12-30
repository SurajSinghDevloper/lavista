import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { Suspense } from "react";
import { RelatedProjects, ServiceCard } from "@/components/site/cards";
import { SERVICES, enquiryHref, findService, serviceHref } from "@/components/site/content";
import { Arrow, Container, CtaBand, LinkButton, PageHero, Pillars, SectionTitle } from "@/components/site/ui";

export const generateStaticParams = () => SERVICES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const s = findService((await params).slug);
  if (!s) return { title: "Page not found", robots: { index: false } };
  return {
    title: s.title,
    description: s.intro,
    alternates: { canonical: serviceHref(s.slug) },
    openGraph: { title: s.title, description: s.intro, images: [{ url: s.img.src, width: s.img.width, height: s.img.height, alt: s.title }] },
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

// The URL (params) is read inside <Suspense> so the page shell is the same for every
// service link — Next.js 16 needs this for instant navigation (see portfolio/[slug]).
export default function ServicePage({ params }: PageProps<"/services/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Service params={params} />
    </Suspense>
  );
}

async function Service({ params }: Pick<PageProps<"/services/[slug]">, "params">) {
  const s = findService((await params).slug);
  if (!s) notFound();
  const at = SERVICES.indexOf(s);
  const others = [1, 2, 3].map((n) => SERVICES[(at + n) % SERVICES.length]);

  return (
    <>
      <PageHero morph={`service-${s.slug}`} image={s.img} eyebrow={s.title} title={s.headline} intro={s.intro}>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <LinkButton href={enquiryHref(s.slug)}>
            Get a free consultation <Arrow />
          </LinkButton>
          <Link href="/services" className="inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white">
            <ArrowLeft className="size-4" /> All services
          </Link>
        </div>
      </PageHero>

      <section className="py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionTitle eyebrow="How we approach it" title="Planned around you" />
            <div className="reveal mt-6 space-y-5 text-base leading-relaxed text-stone-600 sm:text-lg">
              {s.about.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            <div className="reveal mt-9">
              <LinkButton href="/process" tone="dark">
                See our process <Arrow />
              </LinkButton>
            </div>
          </div>
          <aside className="reveal lg:col-span-5">
            <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-stone-100">
              <h2 className="font-display text-3xl font-semibold text-ink">What we can do</h2>
              <ul className="mt-6 space-y-4">
                {s.includes.map((x) => (
                  <li key={x} className="flex items-center gap-3 text-[15px] text-stone-700">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </Container>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <Container className="grid items-center gap-14 lg:grid-cols-2">
          <div className="unveil relative aspect-[4/3] overflow-hidden rounded-[2rem]">
            <Image src={s.img} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 50vw, 90vw" className="photo-drift object-cover" />
          </div>
          <div>
            <SectionTitle eyebrow="The details" title="What makes the difference" />
            <dl className="mt-8 divide-y divide-stone-200">
              {s.points.map((p) => (
                <div key={p.title} className="py-5">
                  <dt className="font-display text-2xl font-semibold text-ink">{p.title}</dt>
                  <dd className="mt-1.5 text-stone-600">{p.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      <Suspense fallback={null}>
        <RelatedProjects service={s} />
      </Suspense>

      <section className="py-20 sm:py-28">
        <Container>
          <SectionTitle eyebrow="Why LA-VISTA" title="What you can count on" />
          <Pillars className="mt-12" />
        </Container>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <SectionTitle eyebrow="Explore more" title="Other spaces we design" />
          <div className="stagger mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => (
              <ServiceCard key={o.slug} s={o} />
            ))}
          </div>
        </Container>
      </section>
      <CtaBand href={enquiryHref(s.slug)} />
    </>
  );
}
