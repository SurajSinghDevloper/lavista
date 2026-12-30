import type { Metadata } from "next";
import { Suspense } from "react";
import { Guard } from "@/components/auth";
import { Loading } from "@/components/ui";
import { WebsitePage } from "@/views/website";

export const metadata: Metadata = { title: "Website" };

export default function Page() {
  return (
    <Guard perm={"website:read"}>
      <Suspense fallback={<Loading />}>
        <WebsitePage />
      </Suspense>
    </Guard>
  );
}
