"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { Suspense, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import clsx from "clsx";
import { NAV } from "./nav";

export function Logo({ light, className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={clsx("flex w-fit items-center gap-3", className)} aria-label="LA-VISTA – home">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 font-display text-lg font-bold leading-none text-white shadow-sm">LV</span>
      {/* both lines are spaced to the same width, and together sit level with the badge */}
      <span className="flex flex-col gap-1.5">
        <span className={clsx("block whitespace-nowrap font-display text-[22px] font-semibold leading-4 tracking-wide transition-colors duration-300", light ? "text-white" : "text-ink")}>LA-VISTA</span>
        <span className={clsx("-mr-[0.54em] block whitespace-nowrap text-[10px] font-semibold uppercase leading-[10px] tracking-[0.54em] transition-colors duration-300", light ? "text-brand-200" : "text-brand-700")}>Interiors</span>
      </span>
    </Link>
  );
}

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

type LinkProps = { href: string; className: (active: boolean) => string; children: (active: boolean) => ReactNode; onClick?: () => void; style?: CSSProperties };

function ActiveLink({ href, className, children, onClick, style }: LinkProps) {
  const active = isActive(usePathname(), href);
  return (
    <Link href={href} className={className(active)} onClick={onClick} style={style} aria-current={active ? "page" : undefined}>
      {children(active)}
    </Link>
  );
}

/** The current page is only known at request time, so the highlight streams in (the plain link shows until then). */
function NavLink(props: LinkProps) {
  return (
    <Suspense
      fallback={
        <Link href={props.href} className={props.className(false)} onClick={props.onClick} style={props.style}>
          {props.children(false)}
        </Link>
      }
    >
      <ActiveLink {...props} />
    </Suspense>
  );
}

/** Floats over each page's photo header; turns solid once you scroll. */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = scrolled && !open;

  return (
    <header
      style={{ viewTransitionName: "site-header" }} // stays put while the page below changes
      className={clsx(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        solid ? "border-stone-900/5 bg-white/90 shadow-sm shadow-stone-900/5 backdrop-blur-md" : open ? "border-transparent" : "border-white/10 bg-gradient-to-b from-black/40 to-black/10"
      )}
    >
      {/* equal side columns keep the menu in the exact centre of the page */}
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
        <Logo light={!solid} />
        <nav className="hidden h-full items-center gap-6 lg:flex xl:gap-9" aria-label="Main">
          {NAV.map((n) => (
            <NavLink
              key={n.href}
              href={n.href}
              className={(active) =>
                clsx(
                  "group relative flex h-full items-center text-sm font-medium transition-colors duration-300",
                  solid ? (active ? "text-ink" : "text-stone-600 hover:text-ink") : active ? "text-white" : "text-white/80 hover:text-white"
                )
              }
            >
              {(active) => (
                <>
                  {n.label}
                  <span
                    className={clsx(
                      "absolute inset-x-0 -bottom-px h-0.5 origin-center rounded-full transition-transform duration-300",
                      solid ? "bg-brand-500" : "bg-brand-300",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    )}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center justify-self-end lg:flex">
          <Link href="/dashboard" className={clsx("flex h-10 items-center whitespace-nowrap text-sm font-medium transition-colors duration-300", solid ? "text-stone-600 hover:text-ink" : "text-white/80 hover:text-white")}>
            Team login
          </Link>
          <span className={clsx("mx-3 h-5 w-px xl:mx-5 transition-colors duration-300", solid ? "bg-stone-200" : "bg-white/25")} aria-hidden />
          <Link href="/contact" className="group inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-brand-500 px-4 xl:px-5 text-sm font-semibold text-white shadow-md shadow-brand-900/20 transition hover:bg-brand-600">
            Free consultation <ArrowRight className="hidden size-4 xl:block transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <button
          type="button"
          className={clsx("-mr-2.5 flex size-11 items-center justify-center justify-self-end rounded-full lg:hidden", solid ? "text-ink" : "text-white")}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* mobile menu */}
      <div className={clsx("fixed inset-0 -z-10 bg-ink/97 backdrop-blur-lg transition-opacity duration-300 lg:hidden", open ? "opacity-100" : "pointer-events-none opacity-0")}>
        <nav className="flex h-full flex-col justify-center gap-2 px-5 sm:px-8" aria-label="Mobile">
          {NAV.map((n, i) => (
            <NavLink
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }}
              className={(active) => clsx("font-display text-5xl font-semibold transition duration-500", open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0", active ? "text-brand-300" : "text-white")}
            >
              {() => n.label}
            </NavLink>
          ))}
          <Link href="/contact" onClick={() => setOpen(false)} className="mt-10 inline-flex w-fit items-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-semibold text-white">
            Book a free consultation <ArrowRight className="size-4" />
          </Link>
          <Link href="/dashboard" onClick={() => setOpen(false)} className="mt-4 text-sm text-stone-400">
            Team login →
          </Link>
        </nav>
      </div>
    </header>
  );
}
