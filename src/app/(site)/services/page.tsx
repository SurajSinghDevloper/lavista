import type { Metadata } from "next";
import { ServiceCard } from "@/components/site/cards";
import { SERVICES } from "@/components/site/content";
import { IMG } from "@/components/site/images";
import { Arrow, Container, CtaBand, LinkButton, PageHero, Pillars, SectionTitle } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Our services",
  description: "Living rooms, modular kitchens, bedrooms, bathrooms, offices and complete turnkey interiors by LA-VISTA Interiors.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        image={IMG.living}
        eyebrow="Our services"
        title={
          <>
            One room, or <em className="font-medium text-brand-200">the whole home.</em>
          </>
        }
        intro="Choose a space to see what we do there, what is included and how we plan it."
      />
      <section className="py-20 sm:py-28">
        <Container className="stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <ServiceCard key={s.slug} s={s} />
          ))}
        </Container>
      </section>
      <section className="bg-white py-20 sm:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle eyebrow="With every service" title="What you can count on" />
            <LinkButton href="/process" tone="outline">
              How we work <Arrow />
            </LinkButton>
          </div>
          <Pillars className="mt-12" />
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
