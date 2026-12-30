/* Clickable cards that lead to the detail pages (server components). */
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ViewTransition } from "react";
import { serviceHref, type Service } from "./content";
import { projectsData } from "./data";
import { ProjectCard } from "./projects";
import { Arrow, Container, LinkButton, SectionTitle } from "./ui";

export function ServiceCard({ s }: { s: Service }) {
  return (
    // prefetch: the page must be ready on click for its photo to grow out of this card
    <Link href={serviceHref(s.slug)} prefetch className="reveal group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-stone-200 sm:aspect-[5/6]">
      <ViewTransition name={`service-${s.slug}`} share="morph" default="none">
        <Image src={s.img} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-[1400ms] ease-out group-hover:scale-110" />
      </ViewTransition>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <span className="absolute right-5 top-5 flex size-11 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg transition duration-300 group-hover:rotate-45 group-hover:bg-brand-500 group-hover:text-white">
        <ArrowUpRight className="size-5" />
      </span>
      <div className="absolute inset-x-0 bottom-0 p-7">
        <h3 className="font-display text-3xl font-semibold text-white">{s.title}</h3>
        <p className="mt-2 max-h-0 overflow-hidden text-sm leading-relaxed text-stone-200 opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100 group-focus-visible:max-h-24 group-focus-visible:opacity-100 max-lg:max-h-24 max-lg:opacity-100">{s.text}</p>
      </div>
    </Link>
  );
}

/** Published projects that match a service; nothing is shown while there are none. */
export async function RelatedProjects({ service }: { service: Service }) {
  const list = (await projectsData()).filter((p) => service.categories.includes(p.category) || p.scope.some((x) => service.scopes.includes(x))).slice(0, 3);
  if (!list.length) return null;
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="Our work" title="Projects like this" />
          <LinkButton href="/portfolio" tone="outline">
            All projects <Arrow />
          </LinkButton>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {list.map((p) => (
            <ProjectCard key={p.id} p={p} />
          ))}
        </div>
      </Container>
    </section>
  );
}
