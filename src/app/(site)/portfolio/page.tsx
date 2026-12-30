import type { Metadata } from "next";
import { Camera } from "lucide-react";
import { Suspense } from "react";
import { PORTFOLIO_CATEGORIES } from "@/lib/constants";
import { projectsData, siteData, whatsappHref } from "@/components/site/data";
import { IMG } from "@/components/site/images";
import { ProjectsGrid } from "@/components/site/projects";
import { Arrow, Container, CtaBand, LinkButton, PageHero } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Our projects",
  description: "Homes, kitchens and workspaces designed and built by LA-VISTA Interiors.",
  alternates: { canonical: "/portfolio" },
};

function GridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {[0, 1, 2].map((i) => (
        <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-stone-200" />
      ))}
    </div>
  );
}

async function EmptyGallery() {
  const { site } = await siteData();
  const wa = whatsappHref(site.whatsapp, "Hello! Could you share photos of projects you have done?");
  return (
    <div className="mx-auto max-w-2xl rounded-[2rem] bg-white px-8 py-16 text-center shadow-sm ring-1 ring-stone-100 sm:px-14">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Camera className="size-7" />
      </span>
      <h2 className="mt-6 font-display text-4xl font-semibold text-ink">Our gallery is being updated</h2>
      <p className="mx-auto mt-4 max-w-md text-stone-600">We&apos;re photographing our latest homes and spaces. Want to see our work now? Ask us for photos and site visits of finished projects.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <LinkButton href="/contact">
          Talk to us <Arrow />
        </LinkButton>
        {wa && (
          <LinkButton href={wa} tone="outline">
            Ask on WhatsApp
          </LinkButton>
        )}
      </div>
    </div>
  );
}

/** /portfolio?category=villa opens with that filter chosen. */
async function Projects({ searchParams }: Pick<PageProps<"/portfolio">, "searchParams">) {
  const { category } = await searchParams;
  const projects = await projectsData();
  if (!projects.length) return <EmptyGallery />;
  const initial = PORTFOLIO_CATEGORIES.find((c) => c.value === category && projects.some((p) => p.category === c.value))?.value ?? "";
  return <ProjectsGrid key={initial} initial={initial} projects={projects.map(({ id, slug, title, category, location, propertyType, area, cover, images }) => ({ id, slug, title, category, location, propertyType, area, cover, images }))} />;
}

export default function PortfolioPage({ searchParams }: PageProps<"/portfolio">) {
  return (
    <>
      <PageHero
        image={IMG.turnkey}
        eyebrow="Our projects"
        title={
          <>
            Homes & spaces <em className="font-medium text-brand-200">we&apos;ve brought to life.</em>
          </>
        }
        intro="Every project starts with a conversation and ends with a handover. Here are some of them."
      />
      <section className="py-20 sm:py-28">
        <Container>
          <Suspense fallback={<GridSkeleton />}>
            <Projects searchParams={searchParams} />
          </Suspense>
        </Container>
      </section>
      <CtaBand title="Like what you see? Let's design yours." />
    </>
  );
}
