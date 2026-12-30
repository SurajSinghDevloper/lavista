import { Arrow, Container, LinkButton } from "@/components/site/ui";

export default function FeatureNotFound() {
  return (
    <section className="bg-ink pb-24 pt-44 text-center">
      <Container className="max-w-xl">
        <h1 className="font-display text-5xl font-semibold text-white">We couldn&apos;t find this page.</h1>
        <p className="mt-5 text-stone-400">Have a look at what makes us different instead.</p>
        <LinkButton href="/why-us" className="mt-10">
          Why LA-VISTA <Arrow />
        </LinkButton>
      </Container>
    </section>
  );
}
