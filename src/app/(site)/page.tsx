import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Quote } from "lucide-react";
import { Suspense } from "react";
import { ServiceCard } from "@/components/site/cards";
import { SERVICES, enquiryHref, featureHref, serviceHref } from "@/components/site/content";
import { fullAddress, projectsData, siteData } from "@/components/site/data";
import { IMG } from "@/components/site/images";
import { CountUp } from "@/components/site/motion";
import { ProjectCard } from "@/components/site/projects";
import { SketchReveal } from "@/components/site/sketch-reveal";
import { Arrow, Container, CtaBand, Eyebrow, LinkButton, PageHero, Pillars, Process, SectionTitle } from "@/components/site/ui";

export const metadata: Metadata = {
  title: { absolute: "LA-VISTA Interiors – Interior design & turnkey execution" },
  alternates: { canonical: "/" },
};

/* ------------------------------ dynamic parts ------------------------------ */
async function Stats() {
  const { site } = await siteData();
  const items = [
    site.yearsExperience ? { n: `${site.yearsExperience}+`, label: "Years of experience", href: "/about" } : null,
    site.projectsDone ? { n: `${site.projectsDone}+`, label: "Projects delivered", href: "/portfolio" } : null,
    site.areas ? { n: site.areas, label: "Where we work", href: "/contact", text: true } : null,
  ].filter(Boolean) as { n: string; label: string; href: string; text?: boolean }[];
  if (!items.length) return null;
  return (
    <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-stone-200 pt-8 sm:grid-cols-3">
      {items.map((s) => (
        <div key={s.label} className="group relative">
          <dt className="text-xs font-medium uppercase tracking-wider text-stone-500 transition-colors group-hover:text-brand-700">
            {/* the link covers the whole figure */}
            <Link href={s.href} className="after:absolute after:inset-0">
              {s.label}
            </Link>
          </dt>
          <dd className={s.text ? "mt-2 font-display text-2xl font-semibold text-ink" : "mt-1 font-display text-5xl font-semibold text-brand-600"}>{s.text ? s.n : <CountUp value={s.n} />}</dd>
        </div>
      ))}
    </dl>
  );
}

async function FeaturedProjects() {
  const all = await projectsData();
  if (!all.length) return null;
  const featured = all.filter((p) => p.featured);
  const list = (featured.length ? featured : all).slice(0, 3);
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="Recent work" title="Spaces we've brought to life" intro="A few of the homes and workspaces our team has designed and built." />
          <LinkButton href="/portfolio" tone="outline" className="reveal">
            All projects <Arrow />
          </LinkButton>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {list.map((p, i) => (
            <div key={p.id} className={i === 1 ? "lg:translate-y-14" : undefined}>
              <ProjectCard p={p} large />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

async function Testimonials() {
  const quotes = (await projectsData()).filter((p) => p.testimonial).slice(0, 3);
  if (!quotes.length) return null;
  return (
    <section className="bg-brand-50/60 py-24 sm:py-28">
      <Container>
        <SectionTitle eyebrow="Kind words" title="What our clients say" center />
        <div className="stagger mt-14 grid gap-6 lg:grid-cols-3">
          {quotes.map((q) => (
            <figure key={q.id} className="reveal relative flex flex-col rounded-3xl bg-white p-8 shadow-sm ring-1 ring-brand-100 transition-shadow hover:shadow-xl">
              <Quote className="size-8 text-brand-300" />
              <blockquote className="mt-5 flex-1 font-display text-2xl leading-snug text-ink">“{q.testimonial}”</blockquote>
              <figcaption className="mt-6 border-t border-stone-100 pt-5 text-sm">
                <span className="font-semibold text-ink">{q.clientName || "Our client"}</span>
                <Link href={`/portfolio/${q.slug}`} className="block text-stone-500 after:absolute after:inset-0 after:rounded-3xl hover:text-brand-700">
                  {q.title}
                  {q.location ? `, ${q.location}` : ""}
                </Link>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Tells search engines who we are and how to reach us. */
async function BusinessJsonLd() {
  const { company } = await siteData();
  const base = process.env.APP_URL || "https://www.lavistavivere.in";
  const data = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: company.name,
    description: "Interior design and turnkey execution for homes and workspaces.",
    url: base,
    image: `${base}/site/hero.jpg`,
    ...(company.phone ? { telephone: company.phone } : {}),
    ...(company.email ? { email: company.email } : {}),
    ...(fullAddress(company) ? { address: { "@type": "PostalAddress", streetAddress: company.address, addressLocality: company.city, addressRegion: company.state, addressCountry: "IN" } } : {}),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/* ---------------------------------- page ---------------------------------- */
export default function HomePage() {
  return (
    <>
      <PageHero
        tall
        image={IMG.hero}
        eyebrow="Interior design · Turnkey execution"
        title={
          <>
            Spaces designed around <em className="font-medium text-brand-200">the way you live.</em>
          </>
        }
        intro="From the first sketch to the final handover, our designers, factory and site team work as one — so your home turns out exactly like the 3D you fell in love with."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <LinkButton href="/contact">
            Book a free consultation <Arrow />
          </LinkButton>
          <LinkButton href="/portfolio" tone="outline-light">
            View our projects
          </LinkButton>
        </div>
      </PageHero>

      <section className="relative z-10 -mt-14 sm:-mt-20">
        <Container>
          <Pillars />
        </Container>
      </section>

      {/* intro */}
      <section className="overflow-hidden py-24 sm:py-32">
        <Container className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <SectionTitle
              eyebrow="Who we are"
              title={
                <>
                  One team, from the first sketch <span className="text-brand-600">to the final key.</span>
                </>
              }
              intro="We are an interior design and execution company. We design your space, make the modular work in our own factory and finish everything on site with our own people — one point of contact and one team accountable for the result."
            />
            <div className="reveal mt-8 flex flex-wrap gap-3">
              <LinkButton href="/about" tone="dark">
                Our story <Arrow />
              </LinkButton>
            </div>
            <Suspense fallback={null}>
              <Stats />
            </Suspense>
          </div>
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <Link href="/about" aria-label="About LA-VISTA" className="unveil group relative block aspect-[4/5] overflow-hidden rounded-[2rem] shadow-2xl shadow-stone-900/20 lg:ml-16">
              <Image src={IMG.studio} alt="A styled console with plants and a round mirror" fill placeholder="blur" sizes="(min-width: 1024px) 40vw, 90vw" className="photo-drift object-cover transition duration-[1400ms] ease-out group-hover:scale-105" />
            </Link>
            <Link href={serviceHref("modular-kitchens")} aria-label="Modular kitchens" className="float-drift group absolute -bottom-8 -left-2 w-[46%] overflow-hidden rounded-2xl border-[6px] border-[#f7f5f2] shadow-xl sm:-left-6 lg:-left-0">
              <div className="relative aspect-square">
                <Image src={IMG.kitchen} alt="A modular kitchen with open shelves" fill placeholder="blur" sizes="(min-width: 1024px) 20vw, 45vw" className="object-cover transition duration-[1400ms] ease-out group-hover:scale-105" />
              </div>
            </Link>
            <Link href={featureHref("3d-design")} className="float-drift absolute -right-2 top-10 rounded-2xl bg-white/95 px-5 py-4 shadow-xl backdrop-blur transition hover:-translate-y-1 sm:-right-6">
              <p className="font-display text-3xl font-semibold text-brand-600">3D</p>
              <p className="text-xs font-medium text-stone-500">before we build</p>
            </Link>
          </div>
        </Container>
      </section>

      {/* sketch → finished room */}
      <section className="bg-brand-100/60 py-24 sm:py-32">
        <Container>
          <SectionTitle eyebrow="From sketch to finished" title="Watch a drawing become a room" intro="Every space we build starts as lines on paper. Drag the handle to see where those lines lead." />
          <SketchReveal />
        </Container>
      </section>

      {/* services */}
      <section className="bg-white py-24 sm:py-32">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle eyebrow="What we design" title="Every room, thoughtfully done" intro="Pick a room or hand us the whole home — the same care goes into every corner." />
            <LinkButton href="/services" tone="outline" className="reveal">
              All services <Arrow />
            </LinkButton>
          </div>
          <div className="stagger mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.filter((s) => s.slug !== "turnkey-interiors").map((s) => (
              <ServiceCard key={s.slug} s={s} />
            ))}
          </div>
          <article className="reveal relative isolate mt-5 overflow-hidden rounded-3xl bg-ink">
            <Image src={IMG.turnkey} alt="" fill placeholder="blur" sizes="100vw" className="photo-drift -z-10 object-cover opacity-70" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
            <div className="max-w-xl px-7 py-16 sm:px-12 sm:py-24">
              <Eyebrow light>Complete homes</Eyebrow>
              <h3 className="mt-4 font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
                {/* the link covers the whole banner; the button below sits above it */}
                <Link href={serviceHref("turnkey-interiors")} className="after:absolute after:inset-0">
                  Turnkey interiors, handed over ready to live in.
                </Link>
              </h3>
              <p className="mt-4 text-stone-300">Civil changes, electrical, plumbing, carpentry, painting and décor — one team, one plan, one timeline.</p>
              <div className="relative z-10 mt-8 flex w-fit flex-wrap gap-3">
                <LinkButton href={enquiryHref("turnkey-interiors")} tone="light">
                  Plan my home <Arrow />
                </LinkButton>
                <LinkButton href={serviceHref("turnkey-interiors")} tone="outline-light">
                  What&apos;s included
                </LinkButton>
              </div>
            </div>
          </article>
        </Container>
      </section>

      {/* process */}
      <section className="relative overflow-hidden bg-ink py-24 sm:py-32">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-brand-500/10 blur-3xl" />
        <Container className="relative">
          <SectionTitle light eyebrow="How we work" title="A clear path from idea to handover" intro="Six simple steps. You always know what happens next — and what it costs." />
          <div className="mt-16">
            <Process dark />
          </div>
          <LinkButton href="/process" tone="outline-light" className="mt-14">
            See the full process <Arrow />
          </LinkButton>
        </Container>
      </section>

      <Suspense fallback={null}>
        <FeaturedProjects />
      </Suspense>
      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>

      <CtaBand />
      <Suspense fallback={null}>
        <BusinessJsonLd />
      </Suspense>
    </>
  );
}
