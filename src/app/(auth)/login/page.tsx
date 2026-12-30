import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";
import { DevelopedBy } from "@/components/site/developed-by";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(197,150,79,0.35),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(149,101,44,0.3),transparent_50%)]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="flex w-fit items-center gap-3" aria-label="LA-VISTA – back to the website">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-500 font-display text-xl font-bold">LV</span>
            <span className="font-display text-2xl font-semibold tracking-wide">LA-VISTA</span>
          </Link>
          <div className="max-w-md">
            <h1 className="font-display text-5xl font-semibold leading-[1.05]">From first enquiry to final handover.</h1>
            <p className="mt-5 text-base leading-relaxed text-stone-300">
              Leads, site visits, 2D/3D designs, quotations, contractors, materials, daily tasks and site-wise accounts — in one place.
            </p>
          </div>
          <p className="text-xs text-stone-500">© LA-VISTA Interiors</p>
        </div>
      </div>
      <div className="flex min-h-screen flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-stone-600 shadow-sm transition hover:border-stone-300 hover:text-ink">
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
            Back to website
          </Link>
          <Link href="/" className="flex items-center gap-2 lg:hidden" aria-label="LA-VISTA – home">
            <span className="flex size-9 items-center justify-center rounded-lg bg-brand-500 font-display text-base font-bold text-white">LV</span>
            <span className="font-display text-xl font-semibold">LA-VISTA</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
        <DevelopedBy className="text-center" />
      </div>
    </div>
  );
}
