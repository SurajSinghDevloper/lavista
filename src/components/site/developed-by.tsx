import clsx from "clsx";

export const DEVELOPER = { name: "SSB Consultancy Pvt Ltd", url: "https://www.ssbconsultancy.com/" } as const;

/** "Designed & developed by SSB Consultancy Pvt Ltd" – opens their site in a new tab. */
export function DevelopedBy({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <p className={clsx("text-xs", dark ? "text-stone-500" : "text-stone-400", className)}>
      Designed &amp; developed by{" "}
      <a
        href={DEVELOPER.url}
        target="_blank"
        // noopener: the new tab can't reach back into this page; the browser still sends just our domain as referrer
        rel="noopener"
        className={clsx("font-semibold underline-offset-4 transition hover:underline", dark ? "text-stone-300 hover:text-white" : "text-stone-600 hover:text-ink")}
      >
        {DEVELOPER.name}
      </a>
    </p>
  );
}
