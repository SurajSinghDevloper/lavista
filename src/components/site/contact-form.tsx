"use client";

import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import clsx from "clsx";

const PROPERTY = [
  { value: "apartment", label: "Apartment / Flat" },
  { value: "villa", label: "Villa" },
  { value: "independent_house", label: "Independent house" },
  { value: "penthouse", label: "Penthouse" },
  { value: "office", label: "Office" },
  { value: "retail", label: "Shop / Showroom" },
  { value: "restaurant", label: "Restaurant / Café" },
  { value: "other", label: "Something else" },
];
const BUDGET = ["Under ₹3 lakh", "₹3 – 6 lakh", "₹6 – 10 lakh", "₹10 – 20 lakh", "Above ₹20 lakh", "Not sure yet"];

type Errors = Record<string, string>;

function Field({ label, name, error, children, optional }: { label: string; name: string; error?: string; children: ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={`c-${name}`} className="block">
      <span className="mb-2 flex items-baseline justify-between text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
        {label}
        {optional && <span className="text-[10px] font-medium normal-case tracking-normal text-stone-400">optional</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

const input = (bad?: string) =>
  clsx(
    "w-full rounded-xl border bg-white px-4 py-3.5 text-[15px] text-ink outline-none transition placeholder:text-stone-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100",
    bad ? "border-red-300" : "border-stone-200"
  );

export function ContactForm({ topic, propertyType = "" }: { topic?: string; propertyType?: string }) {
  const [v, setV] = useState<Record<string, string>>({ name: "", phone: "", email: "", city: "", propertyType, budget: "", message: topic ? `I'm interested in: ${topic}. ` : "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState("");
  const set = (k: string) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const local: Errors = {};
    if (v.name.trim().length < 2) local.name = "Please tell us your name";
    if (v.phone.replace(/\D/g, "").length < 8) local.phone = "Please enter a valid phone number";
    setErrors(local);
    setProblem("");
    if (Object.keys(local).length) return;
    setState("sending");
    try {
      const res = await fetch("/api/v1/public/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, page: window.location.pathname }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        const details: { path?: string; message: string }[] = Array.isArray(json?.error?.details) ? json.error.details : [];
        setErrors(Object.fromEntries(details.filter((d) => d.path).map((d) => [String(d.path), d.message])));
        setProblem(json?.error?.message ?? "Something went wrong. Please try again, or call us.");
        setState("idle");
        return;
      }
      setState("sent");
    } catch {
      setProblem("We couldn't send your message – please check your internet connection and try again.");
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <div className="flex min-h-[460px] flex-col items-center justify-center rounded-3xl bg-white p-10 text-center shadow-xl shadow-stone-900/5 ring-1 ring-stone-100">
        <span className="flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
          <CheckCircle2 className="size-8" />
        </span>
        <h3 className="mt-6 font-display text-4xl font-semibold text-ink">Thank you, {v.name.trim().split(" ")[0]}!</h3>
        <p className="mt-3 max-w-sm text-stone-600">We have your message. Our team will call you on {v.phone} to talk about your space.</p>
        <button type="button" className="mt-8 text-sm font-medium text-brand-700 hover:underline" onClick={() => (setV((x) => ({ ...x, message: "" })), setState("idle"))}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-3xl bg-white p-6 shadow-xl shadow-stone-900/5 ring-1 ring-stone-100 sm:p-10">
      <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Tell us about your space</h2>
      <p className="mt-2 text-sm text-stone-500">Takes a minute. We&apos;ll call you back — the first consultation is free.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Field label="Your name" name="name" error={errors.name}>
          <input id="c-name" className={input(errors.name)} value={v.name} onChange={set("name")} autoComplete="name" placeholder="Full name" maxLength={120} />
        </Field>
        <Field label="Phone" name="phone" error={errors.phone}>
          <input id="c-phone" className={input(errors.phone)} value={v.phone} onChange={set("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" maxLength={20} />
        </Field>
        <Field label="Email" name="email" error={errors.email} optional>
          <input id="c-email" className={input(errors.email)} value={v.email} onChange={set("email")} type="email" autoComplete="email" placeholder="you@example.com" maxLength={200} />
        </Field>
        <Field label="City / area" name="city" error={errors.city} optional>
          <input id="c-city" className={input(errors.city)} value={v.city} onChange={set("city")} autoComplete="address-level2" placeholder="Where is the property?" maxLength={100} />
        </Field>
        <Field label="Property" name="propertyType" optional>
          <select id="c-propertyType" className={input()} value={v.propertyType} onChange={set("propertyType")}>
            <option value="">Choose…</option>
            {PROPERTY.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Budget" name="budget" optional>
          <select id="c-budget" className={input()} value={v.budget} onChange={set("budget")}>
            <option value="">Choose…</option>
            {BUDGET.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="What would you like to do?" name="message" error={errors.message} optional>
            <textarea id="c-message" className={clsx(input(errors.message), "min-h-32 resize-y")} value={v.message} onChange={set("message")} placeholder="e.g. Full interiors for a new 3 BHK, possession in March. Kitchen, wardrobes, living room…" maxLength={3000} />
          </Field>
        </div>
        {/* spam trap – hidden from people and screen readers */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={v.website} onChange={set("website")} />
          </label>
        </div>
      </div>
      {problem && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{problem}</p>}
      <button
        type="submit"
        disabled={state === "sending"}
        className="group mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-8 py-4 text-sm font-semibold tracking-wide text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-600 disabled:opacity-70 sm:w-auto"
      >
        {state === "sending" ? <Loader2 className="size-4 animate-spin" /> : null}
        {state === "sending" ? "Sending…" : "Send message"}
        {state !== "sending" && <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />}
      </button>
      <p className="mt-4 text-xs text-stone-400">We use your details only to reply to you. No spam, ever.</p>
    </form>
  );
}
