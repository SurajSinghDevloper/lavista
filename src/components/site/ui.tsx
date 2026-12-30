/* Building blocks of the public website (server components). */
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Suspense, ViewTransition, type ReactNode } from "react";
import clsx from "clsx";
import { FEATURES, STEPS, featureHref, stepHref } from "./content";
import { IMG } from "./images";
import { siteData, telHref, whatsappHref } from "./data";

export const cx = clsx;

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-7xl px-5 sm:px-8", className)}>{children}</div>;
}

export function Eyebrow({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={cx("flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]", light ? "text-brand-200" : "text-brand-700")}>
      <span className={cx("h-px w-8", light ? "bg-brand-300/70" : "bg-brand-500/70")} />
      {children}
    </p>
  );
}

export function SectionTitle({ eyebrow, title, intro, light, center, className }: { eyebrow?: string; title: ReactNode; intro?: ReactNode; light?: boolean; center?: boolean; className?: string }) {
  return (
    <div className={cx("reveal max-w-2xl", center && "mx-auto text-center [&>p:first-child]:justify-center", className)}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2 className={cx("mt-4 font-display text-4xl font-semibold leading-[1.05] sm:text-5xl", light ? "text-white" : "text-ink")}>{title}</h2>
      {intro && <p className={cx("mt-5 text-base leading-relaxed sm:text-lg", light ? "text-stone-300" : "text-stone-600")}>{intro}</p>}
    </div>
  );
}

type BtnTone = "brand" | "light" | "outline-light" | "dark" | "outline";
const BTN: Record<BtnTone, string> = {
  brand: "bg-brand-500 text-white hover:bg-brand-600 shadow-lg shadow-brand-900/20",
  light: "bg-white text-ink hover:bg-brand-50",
  "outline-light": "border border-white/40 text-white hover:bg-white/10 backdrop-blur-sm",
  dark: "bg-ink text-white hover:bg-stone-800",
  outline: "border border-stone-300 text-ink hover:border-ink",
};
export function LinkButton({ href, children, tone = "brand", className, external }: { href: string; children: ReactNode; tone?: BtnTone; className?: string; external?: boolean }) {
  const cls = cx("group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold tracking-wide transition duration-300 active:scale-[0.97]", BTN[tone], className);
  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
export const Arrow = () => <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />;

/**
 * Big photo header used at the top of every page (the site header floats over it).
 * `morph`: the same name as on the card that leads here – the card's photo then grows into this header.
 */
export function PageHero({ image, eyebrow, title, intro, children, tall, morph }: { image: StaticImageData | string; eyebrow?: string; title: ReactNode; intro?: ReactNode; children?: ReactNode; tall?: boolean; morph?: string }) {
  const photo = (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      <div className="hero-drift absolute inset-0">
        {typeof image === "string" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="hero-photo absolute inset-0 size-full object-cover" />
        ) : (
          <Image src={image} alt="" fill priority placeholder="blur" sizes="100vw" className="hero-photo object-cover" />
        )}
      </div>
    </div>
  );
  return (
    <section className={cx("relative isolate flex items-end overflow-hidden bg-ink", tall ? "min-h-[92svh]" : "min-h-[62svh] sm:min-h-[68svh]")}>
      {morph ? (
        <ViewTransition name={morph} share="morph" default="none">
          {photo}
        </ViewTransition>
      ) : (
        photo
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/30" />
      <Container className={cx("pt-36", tall ? "pb-20 sm:pb-28" : "pb-14 sm:pb-20")}>
        <div className="max-w-3xl">
          {eyebrow && (
            <div className="hero-rise">
              <Eyebrow light>{eyebrow}</Eyebrow>
            </div>
          )}
          <h1 className={cx("hero-title mt-5 font-display font-semibold leading-[0.98] text-white", tall ? "text-5xl sm:text-7xl lg:text-[86px]" : "text-5xl sm:text-6xl lg:text-7xl")}>{title}</h1>
          {intro && <p className="hero-rise mt-6 max-w-2xl text-base leading-relaxed text-stone-200 [animation-delay:300ms] sm:text-lg">{intro}</p>}
          {children && <div className="hero-rise [animation-delay:450ms]">{children}</div>}
        </div>
      </Container>
    </section>
  );
}

/** "Learn more →" inside a card that is itself the link. */
export const LearnMore = ({ className }: { className?: string }) => (
  <span className={cx("inline-flex items-center gap-2 text-sm font-semibold", className)}>
    Learn more <Arrow />
  </span>
);

/* ------------------------------- Pillars ------------------------------- */
/** What sets us apart – each one opens its own page (`except` leaves out the page you are on). */
export function Pillars({ className, except }: { className?: string; except?: string }) {
  const list = FEATURES.filter((f) => f.slug !== except);
  return (
    <div className={cx("grid gap-px overflow-hidden rounded-3xl bg-stone-200 shadow-2xl shadow-stone-900/10", list.length === 3 ? "lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4", className)}>
      {list.map((p) => (
        <Link key={p.slug} href={featureHref(p.slug)} className="group flex flex-col bg-white p-7 transition duration-300 hover:bg-brand-50 focus-visible:-outline-offset-2">
          <span className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition duration-300 group-hover:bg-brand-500 group-hover:text-white">
            <p.icon className="size-5" />
          </span>
          <h3 className="mt-5 font-display text-2xl font-semibold text-ink">{p.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">{p.text}</p>
          <LearnMore className="mt-auto pt-5 text-brand-700" />
        </Link>
      ))}
    </div>
  );
}

/* ------------------------------- Process ------------------------------- */
export function Process({ dark }: { dark?: boolean }) {
  return (
    <ol className="stagger grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {STEPS.map((s, i) => (
        <li key={s.id} className="reveal">
          <Link href={stepHref(s.id)} className="group block">
          <div className="flex items-center gap-4">
            <span className={cx("font-display text-6xl font-semibold leading-none", "transition-colors duration-300", dark ? "text-brand-400/40 group-hover:text-brand-300" : "text-brand-200 group-hover:text-brand-500")}>{String(i + 1).padStart(2, "0")}</span>
            <span className={cx("relative h-px flex-1", dark ? "bg-white/15" : "bg-stone-200")}>
              <span className={cx("draw-line absolute inset-0", dark ? "bg-brand-400" : "bg-brand-500")} />
            </span>
            <s.icon className={cx("size-5", dark ? "text-brand-300" : "text-brand-600")} />
          </div>
          <h3 className={cx("mt-5 font-display text-2xl font-semibold transition-colors", dark ? "text-white group-hover:text-brand-200" : "text-ink group-hover:text-brand-700")}>{s.title}</h3>
          <p className={cx("mt-2 text-sm leading-relaxed", dark ? "text-stone-400" : "text-stone-600")}>{s.text}</p>
            <LearnMore className={cx("mt-4", dark ? "text-brand-200" : "text-brand-700")} />
          </Link>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------ Call to action ------------------------------ */
async function CtaContact() {
  const { company, site } = await siteData();
  const tel = telHref(company.phone);
  const wa = whatsappHref(site.whatsapp);
  if (!tel && !wa) return null;
  return (
    <p className="mt-6 text-sm text-stone-300">
      or{" "}
      {tel && (
        <a href={tel} className="font-semibold text-white underline decoration-brand-400 underline-offset-4 hover:text-brand-200">
          call {company.phone?.split(/[,/]/)[0]?.trim()}
        </a>
      )}
      {tel && wa && " · "}
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline decoration-brand-400 underline-offset-4 hover:text-brand-200">
          chat on WhatsApp
        </a>
      )}
    </p>
  );
}

export function CtaBand({ title = "Let's create a space you'll love coming home to.", text = "Tell us about your home or office. The first consultation is free, and there is no obligation.", href = "/contact" }: { title?: string; text?: string; href?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-ink py-24 sm:py-32">
      <Image src={IMG.cta} alt="" fill placeholder="blur" sizes="100vw" className="photo-drift -z-10 object-cover opacity-40" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
      <Container>
        <div className="reveal max-w-2xl">
          <Eyebrow light>Start your project</Eyebrow>
          <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.05] text-white sm:text-6xl">{title}</h2>
          <p className="mt-5 text-lg leading-relaxed text-stone-300">{text}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <LinkButton href={href}>
              Book a free consultation <Arrow />
            </LinkButton>
            <LinkButton href="/portfolio" tone="outline-light">
              See our projects
            </LinkButton>
          </div>
          <Suspense fallback={null}>
            <CtaContact />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}

/* -------------------------------- Brand icons -------------------------------- */
export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}
export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z" />
    </svg>
  );
}
export function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z" />
    </svg>
  );
}
export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
    </svg>
  );
}
