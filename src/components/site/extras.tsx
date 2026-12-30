import { siteData, whatsappHref } from "./data";
import { WhatsAppIcon } from "./ui";

/** Green WhatsApp button in the corner – only when a WhatsApp number is set in ERP → Website. */
export async function WhatsAppFloat() {
  const { site } = await siteData();
  const wa = whatsappHref(site.whatsapp);
  if (!wa) return null;
  return (
    <a
      href={wa}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-emerald-900/30 transition hover:scale-105 sm:bottom-7 sm:right-7"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
