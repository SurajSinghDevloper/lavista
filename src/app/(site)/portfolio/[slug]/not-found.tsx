import { Arrow, Container, LinkButton } from "@/components/site/ui";

export default function ProjectNotFound() {
  return (
    <section className="bg-ink pb-24 pt-44 text-center">
      <Container className="max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-300">Project not found</p>
        <h1 className="mt-5 font-display text-5xl font-semibold text-white">This project isn&apos;t on show any more.</h1>
        <p className="mt-5 text-stone-400">It may have been moved or taken down. Have a look at our other work.</p>
        <LinkButton href="/portfolio" className="mt-10">
          All projects <Arrow />
        </LinkButton>
      </Container>
    </section>
  );
}
