import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, Eye, Gem, HeartHandshake, Timer } from "lucide-react";
import { Suspense } from "react";
import { featureHref, serviceHref } from "@/components/site/content";
import { siteData } from "@/components/site/data";
import { IMG } from "@/components/site/images";
import { CountUp } from "@/components/site/motion";
import { Arrow, Container, CtaBand, LearnMore, LinkButton, PageHero, Pillars, Process, SectionTitle } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "About us",
  description: "LA-VISTA Interiors is a design studio and execution team under one roof – 3D design, factory-made modular work and our own site team.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  { icon: Eye, title: "Design that fits your life", page: "3d-design", text: "We start with how you live — your routines, your family, your things — and design around that, not around a catalogue." },
  { icon: Gem, title: "Quality you can touch", page: "factory-made", text: "Good boards, hardware and finishes, made with care in our factory and fitted properly on site." },
  { icon: HeartHandshake, title: "Honest, itemised pricing", page: "clear-quotes", text: "Every item written down before we begin. If something changes, you know about it — and agree — first." },
  { icon: Timer, title: "Planned, tracked timelines", page: "daily-updates", text: "Each stage is planned and tracked, with daily photos and updates from site so you are never in the dark." },
];

const SCOPE = [
  { label: "Full home interiors", service: "turnkey-interiors" },
  { label: "Modular kitchens", service: "modular-kitchens" },
  { label: "Wardrobes & storage", service: "bedrooms-wardrobes" },
  { label: "Living & dining rooms", service: "living-rooms" },
  { label: "Bedrooms & kids' rooms", service: "bedrooms-wardrobes" },
  { label: "Bathrooms", service: "bathrooms" },
  { label: "False ceilings & lighting", service: "living-rooms" },
  { label: "Flooring & tiling", service: "turnkey-interiors" },
  { label: "Painting & wall finishes", service: "turnkey-interiors" },
  { label: "Electrical & plumbing", service: "turnkey-interiors" },
  { label: "Furniture & décor", service: "turnkey-interiors" },
  { label: "Offices & commercial spaces", service: "offices-commercial" },
];

async function Numbers() {
  const { site } = await siteData();
  const items = [
    site.yearsExperience ? { n: `${site.yearsExperience}+`, label: "years designing & building" } : null,
    site.projectsDone ? { n: `${site.projectsDone}+`, label: "homes & spaces delivered" } : null,
  ].filter(Boolean) as { n: string; label: string }[];
  if (!items.length && !site.areas) return null;
  return (
    <section className="border-y border-stone-200 bg-white py-14">
      <Container className="flex flex-wrap items-center justify-around gap-10 text-center">
        {items.map((s) => (
          <div key={s.label} className="reveal">
            <p className="font-display text-6xl font-semibold text-brand-600">
              <CountUp value={s.n} />
            </p>
            <p className="mt-1 text-sm font-medium uppercase tracking-wider text-stone-500">{s.label}</p>
          </div>
        ))}
        {site.areas && (
          <div className="reveal max-w-xs">
            <p className="font-display text-3xl font-semibold text-ink">{site.areas}</p>
            <p className="mt-1 text-sm font-medium uppercase tracking-wider text-stone-500">where we work</p>
          </div>
        )}
      </Container>
    </section>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageHero
        image={IMG.about}
        eyebrow="About us"
        title={
          <>
            Design and build, <em className="font-medium text-brand-200">under one roof.</em>
          </>
        }
        intro="Designers, a factory and a site team that work together every day — so what you see in 3D is what you get at handover."
      />

      {/* story */}
      <section className="py-24 sm:py-32">
        <Container className="grid items-center gap-16 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <div className="unveil relative aspect-[3/4] overflow-hidden rounded-[2rem] shadow-2xl shadow-stone-900/15">
              <Image src={IMG.studio} alt="A styled corner with a round mirror and plants" fill placeholder="blur" sizes="(min-width: 1024px) 40vw, 90vw" className="photo-drift object-cover" />
            </div>
            <div className="float-drift absolute -bottom-6 right-6 rounded-2xl bg-ink px-6 py-5 text-white shadow-xl">
              <p className="font-display text-2xl font-semibold">Design · Make · Build</p>
              <p className="mt-1 text-xs text-stone-400">one team, one point of contact</p>
            </div>
          </div>
          <div className="lg:col-span-7 lg:pl-8">
            <SectionTitle eyebrow="Our story" title="We believe a home should feel like you." />
            <div className="reveal mt-6 space-y-5 text-base leading-relaxed text-stone-600 sm:text-lg">
              <p>
                At LA-VISTA we work on a simple idea: the people who design your home should also be the people who build it. When design, making and site work are split between different vendors, details get lost — and you end up chasing everyone.
              </p>
              <p>
                So we keep it together. Our designers plan every room with you in 2D and 3D. Modular kitchens, wardrobes and units are made in our own factory. Our site team handles civil, electrical, carpentry and finishing, and sends you updates every day.
              </p>
              <p>The result is a space that looks like the design you approved, built to last, and handed over clean and ready to live in.</p>
            </div>
            <div className="reveal mt-9">
              <LinkButton href="/portfolio" tone="dark">
                See our work <Arrow />
              </LinkButton>
            </div>
          </div>
        </Container>
      </section>

      <Suspense fallback={null}>
        <Numbers />
      </Suspense>

      {/* values */}
      <section className="py-24 sm:py-32">
        <Container>
          <SectionTitle eyebrow="What we stand for" title="The way we work" center />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <Link key={v.title} href={featureHref(v.page)} className="reveal group flex flex-col rounded-3xl bg-white p-8 shadow-sm ring-1 ring-stone-100 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <v.icon className="size-6" />
                </span>
                <h3 className="mt-6 font-display text-2xl font-semibold text-ink">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{v.text}</p>
                <LearnMore className="mt-auto pt-5 text-brand-700" />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* scope */}
      <section className="bg-white py-24 sm:py-32">
        <Container className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow="What we do" title="Everything your space needs" intro="Take one room or the whole home — we handle the design, the material, the making and the fitting." />
            <ul className="reveal mt-10 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {SCOPE.map((s) => (
                <li key={s.label}>
                  <Link href={serviceHref(s.service)} className="flex items-center gap-3 text-[15px] text-stone-700 transition hover:text-brand-700">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal grid grid-cols-2 gap-4">
            <Link href={serviceHref("bedrooms-wardrobes")} aria-label="Bedrooms & wardrobes" className="relative mt-12 block aspect-[3/4] overflow-hidden rounded-3xl">
              <Image src={IMG.bedroom} alt="A calm bedroom with a padded headboard" fill placeholder="blur" sizes="(min-width: 1024px) 25vw, 45vw" className="photo-drift object-cover" />
            </Link>
            <Link href={serviceHref("living-rooms")} aria-label="Living rooms" className="relative block aspect-[3/4] overflow-hidden rounded-3xl">
              <Image src={IMG.living} alt="A soft, neutral living room" fill placeholder="blur" sizes="(min-width: 1024px) 25vw, 45vw" className="photo-drift object-cover" />
            </Link>
          </div>
        </Container>
      </section>

      {/* process */}
      <section className="py-24 sm:py-32">
        <Container>
          <SectionTitle eyebrow="How we work" title="Six steps to a finished home" intro="Simple, clear and planned — so you always know what is happening and what comes next." />
          <div className="mt-16">
            <Process />
          </div>
        </Container>
      </section>

      <section className="pb-24 sm:pb-32">
        <Container>
          <Pillars />
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
