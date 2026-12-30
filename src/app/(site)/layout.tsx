import type { Metadata } from "next";
import { Suspense } from "react";
import { WhatsAppFloat } from "@/components/site/extras";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

const DESCRIPTION =
  "LA-VISTA Interiors designs and builds homes and workspaces – 3D designs, factory-made modular kitchens and wardrobes, and complete turnkey execution by our own team.";

export const metadata: Metadata = {
  // the ERP sets no-index for itself; the public website should be found on Google
  metadataBase: new URL(process.env.APP_URL || "https://www.lavistavivere.in"),
  title: { default: "LA-VISTA Interiors – Interior design & turnkey execution", template: "%s · LA-VISTA Interiors" },
  description: DESCRIPTION,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "LA-VISTA Interiors",
    title: "LA-VISTA Interiors – Interior design & turnkey execution",
    description: DESCRIPTION,
    images: [{ url: "/site/hero.jpg", width: 2000, height: 1055, alt: "A warm, sunlit living room" }],
  },
};

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen bg-[#f7f5f2] text-ink">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <Suspense fallback={null}>
        <WhatsAppFloat />
      </Suspense>
    </div>
  );
}
