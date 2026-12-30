"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import clsx from "clsx";

export const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** "12+" counts up from 0 the first time it is seen. The real figure is in the page from the start (search engines, no script). */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^(\d+)(.*)$/);
    if (!el || !m || lessMotion()) return;
    const end = Number(m[1]);
    let frame = 0;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - start) / 1400));
          el.textContent = `${Math.round(end * (1 - (1 - t) ** 4))}${m[2]}`;
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value]);
  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden className="tabular-nums">
        {value}
      </span>
    </>
  );
}

/** Process page: the steps stay under the header while you read, with the current one lit up. */
export function StepNav({ steps }: { steps: { id: string; title: string }[] }) {
  const [current, setCurrent] = useState("");
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let id = "";
      for (const s of steps) if ((document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) <= line) id = s.id;
      setCurrent(id);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [steps]);

  // on a phone the row scrolls sideways – keep the current step in view
  useEffect(() => {
    const row = list.current;
    const chip = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: lessMotion() ? "auto" : "smooth" });
  }, [current]);

  const go = (e: MouseEvent, id: string) => {
    const target = document.getElementById(id);
    if (!target || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.history.replaceState(null, "", `#${id}`);
    target.scrollIntoView({ behavior: lessMotion() ? "auto" : "smooth" });
  };

  return (
    <nav aria-label="Steps" className="sticky top-16 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div ref={list} className="relative mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none] sm:px-8">
        {steps.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={(e) => go(e, s.id)}
            aria-current={current === s.id ? "step" : undefined}
            className={clsx(
              "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition duration-300",
              current === s.id ? "border-brand-600 bg-brand-600 text-white" : "border-stone-300 text-stone-600 hover:border-ink hover:text-ink"
            )}
          >
            {i + 1}. {s.title}
          </a>
        ))}
      </div>
    </nav>
  );
}
