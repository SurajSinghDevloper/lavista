import type { Metadata } from "next";
import { IMG } from "@/components/site/images";
import { Arrow, Container, CtaBand, LinkButton, PageHero, Pillars, Process, SectionTitle } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Why LA-VISTA",
  description: "3D design before work starts, modular work from our own factory, itemised quotations and daily site updates.",
  alternates: { canonical: "/why-us" },
};

export default function WhyUsPage() {
  return (
    <>
      <PageHero
        image={IMG.about}
        eyebrow="Why LA-VISTA"
        title={
          <>
            Four things that make <em className="font-medium text-brand-200">the difference.</em>
          </>
        }
        intro="Choose any one to see how it works and what it means for your home."
      />
      <section className="py-20 sm:py-28">
        <Container>
          <Pillars />
          <div className="mt-10">
            <LinkButton href="/about" tone="outline">
              More about us <Arrow />
            </LinkButton>
          </div>
        </Container>
      </section>
      <section className="bg-white py-20 sm:py-28">
        <Container>
          <SectionTitle eyebrow="How we work" title="Six steps to a finished home" />
          <div className="mt-14">
            <Process />
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
