import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Suspense } from "react";
import { SERVICES, serviceHref } from "./content";
import { DevelopedBy } from "./developed-by";
import { NAV } from "./nav";
import { fullAddress, siteData, telHref, whatsappHref } from "./data";
import { Container, FacebookIcon, InstagramIcon, WhatsAppIcon, YoutubeIcon } from "./ui";

async function FooterContact() {
  const { company, site } = await siteData();
  const tel = telHref(company.phone);
  const address = fullAddress(company);
  return (
    <ul className="space-y-3 text-sm text-stone-400">
      {company.phone && (
        <li className="flex gap-3">
          <Phone className="mt-0.5 size-4 shrink-0 text-brand-400" />
          {tel ? <a href={tel} className="hover:text-white">{company.phone}</a> : company.phone}
        </li>
      )}
      {company.email && (
        <li className="flex gap-3">
          <Mail className="mt-0.5 size-4 shrink-0 text-brand-400" />
          <a href={`mailto:${company.email}`} className="break-all hover:text-white">
            {company.email}
          </a>
        </li>
      )}
      {address && (
        <li className="flex gap-3">
          <MapPin className="mt-0.5 size-4 shrink-0 text-brand-400" />
          {site.mapUrl ? (
            <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              {address}
            </a>
          ) : (
            <span>{address}</span>
          )}
        </li>
      )}
      {site.hours && (
        <li className="flex gap-3">
          <Clock className="mt-0.5 size-4 shrink-0 text-brand-400" />
          {site.hours}
        </li>
      )}
      {!company.phone && !company.email && !address && (
        <li>
          <Link href="/contact" className="hover:text-white">
            Send us a message →
          </Link>
        </li>
      )}
    </ul>
  );
}

async function FooterSocial() {
  const { site } = await siteData();
  const wa = whatsappHref(site.whatsapp);
  const links = [
    site.instagram && { href: site.instagram, label: "Instagram", Icon: InstagramIcon },
    site.facebook && { href: site.facebook, label: "Facebook", Icon: FacebookIcon },
    site.youtube && { href: site.youtube, label: "YouTube", Icon: YoutubeIcon },
    wa && { href: wa, label: "WhatsApp", Icon: WhatsAppIcon },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof InstagramIcon }[];
  if (!links.length) return null;
  return (
    <div className="mt-7 flex gap-2.5">
      {links.map(({ href, label, Icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex size-10 items-center justify-center rounded-full border border-white/10 text-stone-300 transition hover:border-brand-400 hover:bg-brand-500 hover:text-white">
          <Icon className="size-[18px]" />
        </a>
      ))}
    </div>
  );
}

async function Copyright() {
  const { company } = await siteData();
  return (
    <p>
      © {new Date().getFullYear()} {company.name}. All rights reserved.
    </p>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-[#141210] text-stone-300">
      <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-500 font-display text-lg font-bold text-white">LV</span>
            <span className="font-display text-2xl font-semibold tracking-wide text-white">LA-VISTA</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-stone-400">Interior design and turnkey execution — homes and workspaces designed in 3D, made in our factory and finished by our own site team.</p>
          <Suspense fallback={null}>
            <FooterSocial />
          </Suspense>
        </div>
        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Explore</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {[...NAV, { href: "/why-us", label: "Why LA-VISTA" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-stone-400 transition hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">What we do</h3>
          <ul className="mt-5 space-y-3 text-sm text-stone-400">
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <Link href={serviceHref(s.slug)} className="transition hover:text-white">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Get in touch</h3>
          <div className="mt-5">
            <Suspense fallback={<div className="h-24" />}>
              <FooterContact />
            </Suspense>
          </div>
        </div>
      </Container>
      <div className="border-t border-white/5">
        <Container className="flex flex-col gap-2 py-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <Suspense fallback={<p>LA-VISTA</p>}>
            <Copyright />
          </Suspense>
          <DevelopedBy dark />
          <Link href="/dashboard" className="hover:text-stone-300">
            Team login
          </Link>
        </Container>
      </div>
    </footer>
  );
}
