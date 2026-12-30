import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { STEPS } from "@/components/site/content";
import { IMG } from "@/components/site/images";
import { Arrow, Container, CtaBand, LinkButton, PageHero, Pillars, SectionTitle } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Our process",
  description: "How LA-VISTA Interiors works, step by step: consultation, measurement, 3D design, quotation, execution and handover.",
  alternates: { canonical: "/process" },
};

export default function ProcessPage() {
  return (
    <>
      <PageHero
        image={IMG.studio}
        eyebrow="How we work"
        title={
          <>
            From first idea <em className="font-medium text-brand-200">to handover.</em>
          </>
        }
        intro="Six simple steps. You always know what happens next — and what it costs."
      />
      <nav aria-label="Steps" className="border-b border-stone-200 bg-white">
        <Container className="flex flex-wrap gap-2 py-6">
          {STEPS.map((s, i) => (
            <Link key={s.id} href={`#${s.id}`} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-600 transition hover:border-ink hover:text-ink">
              {i + 1}. {s.title}
            </Link>
          ))}
        </Container>
      </nav>
      <section className="py-12 sm:py-16">
        <Container>
          <ol className="divide-y divide-stone-200">
            {STEPS.map((s, i) => (
              <li key={s.id} id={s.id} className="grid scroll-mt-16 gap-8 py-12 sm:py-16 lg:grid-cols-12">
                <div className="flex items-center gap-5 self-start lg:col-span-2">
                  <span className="font-display text-7xl font-semibold leading-none text-brand-300">{String(i + 1).padStart(2, "0")}</span>
                  <s.icon className="size-6 text-brand-600" />
                </div>
                <div className="lg:col-span-6">
                  <h2 className="font-display text-4xl font-semibold text-ink">{s.title}</h2>
                  <p className="mt-4 text-base leading-relaxed text-stone-600 sm:text-lg">{s.detail}</p>
                  {s.more && (
                    <LinkButton href={s.more.href} tone="outline" className="mt-7">
                      {s.more.label} <Arrow />
                    </LinkButton>
                  )}
                </div>
                <ul className="space-y-4 self-start rounded-3xl bg-white p-7 shadow-sm ring-1 ring-stone-100 lg:col-span-4">
                  {s.happens.map((h) => (
                    <li key={h} className="flex gap-3 text-[15px] text-stone-700">
                      <Check className="mt-0.5 size-5 shrink-0 text-brand-600" />
                      {h}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <section className="pb-20 sm:pb-28">
        <Container>
          <SectionTitle eyebrow="Along the way" title="What you can count on" />
          <Pillars className="mt-12" />
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
