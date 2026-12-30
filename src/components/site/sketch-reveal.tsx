"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import clsx from "clsx";
import { SKETCHES } from "./images";
import { lessMotion } from "./motion";

const REST = 46;
const SIZES = "(min-width: 1280px) 1216px, 100vw";

/**
 * A pencil drawing over the finished room; drag the handle to wipe between them.
 * The position lives in the CSS variable --cut (no re-render while dragging).
 */
export function SketchReveal() {
  const box = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const dragging = useRef(false);
  const touchStart = useRef<number | null>(null);
  const [room, setRoom] = useState(SKETCHES[0].id);
  const [loaded, setLoaded] = useState([SKETCHES[0].id]); // other rooms are only downloaded once chosen

  const place = useCallback((percent: number, smooth: boolean) => {
    const el = box.current;
    if (!el) return;
    const cut = Math.min(100, Math.max(0, percent));
    el.classList.toggle("sketch-play", smooth);
    el.style.setProperty("--cut", `${cut}%`);
    if (range.current) {
      range.current.value = String(Math.round(cut));
      range.current.setAttribute("aria-valuetext", `${Math.round(cut)}% drawing, ${100 - Math.round(cut)}% finished room`);
    }
  }, []);

  /** Starts as a full drawing, then wipes to the resting place – which also shows that it can be dragged. */
  const play = useCallback(() => {
    if (lessMotion()) return place(REST, false);
    place(100, false);
    box.current?.getBoundingClientRect(); // apply the start position before animating away from it
    place(REST, true);
  }, [place]);

  useEffect(() => {
    const el = box.current;
    if (!el || lessMotion()) return;
    if (el.getBoundingClientRect().top > window.innerHeight * 0.6) place(100, false);
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        if (!dragging.current) place(REST, true);
      },
      { threshold: 0.45 }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [place]);

  const choose = (id: string) => {
    if (id === room) return;
    setLoaded((x) => (x.includes(id) ? x : [...x, id]));
    setRoom(id);
    play();
  };

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    place(((e.clientX - r.left) / r.width) * 100, false);
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    // a finger may only be scrolling past, so on touch wait for a clear sideways move
    touchStart.current = e.pointerType === "mouse" ? null : e.clientX;
    if (e.pointerType === "mouse") follow(e);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    if (touchStart.current !== null && Math.abs(e.clientX - touchStart.current) < 6) return;
    touchStart.current = null;
    follow(e);
  };
  const stop = () => {
    dragging.current = false;
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
    if (!step) return;
    e.preventDefault();
    place(Number(e.currentTarget.value) + step, false);
  };

  return (
    <div className="mt-12">
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Choose a room">
        {SKETCHES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={room === s.id}
            onClick={() => choose(s.id)}
            className={clsx(
              "rounded-full border px-3.5 py-2.5 sm:px-5 text-sm font-medium transition duration-300 active:scale-[0.97]",
              room === s.id ? "border-ink bg-ink text-white" : "border-stone-300 bg-white/60 text-stone-700 hover:border-ink hover:text-ink"
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div
        ref={box}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={stop}
        onPointerCancel={stop}
        className="relative aspect-[4/5] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-3xl bg-brand-50 shadow-2xl shadow-brand-900/15 sm:aspect-video"
      >
        {SKETCHES.filter((s) => loaded.includes(s.id)).map((s) => (
          <div key={s.id} aria-hidden={room !== s.id} className={clsx("absolute inset-0 transition-opacity duration-300", room === s.id ? "opacity-100" : "opacity-0")}>
            <Image src={s.photo} alt={`${s.label}, finished`} fill placeholder="blur" sizes={SIZES} draggable={false} className="object-cover" />
            <div className="absolute inset-0 [clip-path:inset(0_calc(100%-var(--cut))_0_0)]">
              <Image src={s.sketch} alt={`${s.label}, pencil drawing`} fill placeholder="blur" sizes={SIZES} draggable={false} className="object-cover" />
            </div>
          </div>
        ))}
        {/* each label is wiped away together with its picture */}
        <div className="pointer-events-none absolute inset-0 [clip-path:inset(0_0_0_var(--cut))]">
          <span className="absolute bottom-5 right-5 rounded-full bg-ink/80 px-4 py-2 text-xs font-semibold text-white">Finished</span>
        </div>
        <div className="pointer-events-none absolute inset-0 [clip-path:inset(0_calc(100%-var(--cut))_0_0)]">
          <span className="absolute bottom-5 left-5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-brand-800 ring-1 ring-brand-200">Drawing</span>
        </div>

        <input
          ref={range}
          type="range"
          min={0}
          max={100}
          defaultValue={REST}
          onKeyDown={onKey}
          onChange={(e) => place(Number(e.target.value), false)}
          aria-label="Compare the drawing with the finished room"
          className="peer pointer-events-none absolute inset-0 size-full opacity-0"
        />
        <div className="pointer-events-none absolute inset-y-0 left-(--cut) w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgb(0_0_0/0.35)] peer-focus-visible:[&>span]:ring-4 peer-focus-visible:[&>span]:ring-brand-500">
          <span className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-700 shadow-xl">
            <ChevronLeft className="-mr-1 size-5" />
            <ChevronRight className="-ml-1 size-5" />
          </span>
        </div>
      </div>
    </div>
  );
}
