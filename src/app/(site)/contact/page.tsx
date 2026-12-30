import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { ContactForm } from "@/components/site/contact-form";
import { findService, stepHref } from "@/components/site/content";
import { fullAddress, siteData, telHref, whatsappHref } from "@/components/site/data";
import { IMG } from "@/components/site/images";
import { Container, PageHero, WhatsAppIcon } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Book a free interior design consultation with LA-VISTA Interiors. Call, WhatsApp or send us a message.",
  alternates: { canonical: "/contact" },
};

const NEXT_STEPS = [
  { step: "consultation", title: "We call you", text: "A designer calls to understand your space, needs and budget." },
  { step: "measurement", title: "We visit & measure", text: "We see the site, take exact measurements and share ideas." },
  { step: "design", title: "You see the design", text: "Layouts and 3D views, with a clear, itemised quotation." },
];

function Card({ icon, title, children, href }: { icon: ReactNode; title: string; children: ReactNode; href?: string | null }) {
  const body = (
    <>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500">{title}</span>
        <span className="mt-1 block break-words text-[15px] font-medium text-ink">{children}</span>
      </span>
    </>
  );
  const cls = "group flex items-start gap-4 rounded-2xl bg-white p-5 ring-1 ring-stone-100 transition";
  return href ? (
    <a href={href} className={`${cls} hover:shadow-lg hover:ring-brand-200`} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
}

async function ContactDetails() {
  const { company, site } = await siteData();
  const tel = telHref(company.phone);
  const wa = whatsappHref(site.whatsapp);
  const address = fullAddress(company);
  return (
    <div className="space-y-3">
      {company.phone && (
        <Card icon={<Phone className="size-5" />} title="Call us" href={tel}>
          {company.phone}
        </Card>
      )}
      {wa && (
        <Card icon={<WhatsAppIcon className="size-5" />} title="WhatsApp" href={wa}>
          {site.whatsapp}
        </Card>
      )}
      {company.email && (
        <Card icon={<Mail className="size-5" />} title="Email" href={`mailto:${company.email}`}>
          {company.email}
        </Card>
      )}
      {address && (
        <Card icon={<MapPin className="size-5" />} title="Visit our studio" href={site.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}>
          {address}
        </Card>
      )}
      {site.hours && (
        <Card icon={<Clock className="size-5" />} title="Opening hours">
          {site.hours}
        </Card>
      )}
    </div>
  );
}

/** /contact?service=modular-kitchens (from a service page) – starts the message with that topic. */
async function PrefilledForm({ searchParams }: Pick<PageProps<"/contact">, "searchParams">) {
  const service = findService((await searchParams).service);
  return <ContactForm key={service?.slug} topic={service?.title} propertyType={service?.propertyType} />;
}

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
  return (
    <>
      <PageHero
        image={IMG.contact}
        eyebrow="Contact"
        title={
          <>
            Let&apos;s talk about <em className="font-medium text-brand-200">your space.</em>
          </>
        }
        intro="Share a few details and we'll call you back. The first consultation is free — no obligation."
      />
      <section className="relative py-20 sm:py-28">
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Suspense fallback={<div className="h-[720px] animate-pulse rounded-3xl bg-white" />}>
              <PrefilledForm searchParams={searchParams} />
            </Suspense>
          </div>
          <aside className="space-y-10 lg:col-span-5">
            <div>
              <h2 className="font-display text-3xl font-semibold text-ink">Prefer to talk now?</h2>
              <p className="mt-2 text-sm text-stone-500">Reach us directly — we&apos;re happy to help.</p>
              <div className="mt-6">
                <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-stone-200" />}>
                  <ContactDetails />
                </Suspense>
              </div>
            </div>
            <div className="rounded-3xl bg-ink p-8 text-white">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">What happens next</h2>
              <ol className="mt-6 space-y-6">
                {NEXT_STEPS.map((s, i) => (
                  <li key={s.title}>
                    <Link href={stepHref(s.step)} className="flex gap-4 transition hover:text-brand-200">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-brand-400/50 font-display text-lg font-semibold text-brand-200">{i + 1}</span>
                    <span>
                      <span className="block font-display text-xl font-semibold">{s.title}</span>
                      <span className="mt-1 block text-sm text-stone-400">{s.text}</span>
                    </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
