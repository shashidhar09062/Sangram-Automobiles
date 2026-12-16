import { siteConfig, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

export function WhatsAppFloat({ label, message }: { label: string; message: string }) {
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="group fixed bottom-5 right-5 z-30 inline-flex h-13 w-13 items-center justify-center rounded-full bg-[#1f7a4d] text-white shadow-[0_12px_30px_-8px_rgba(7,35,26,0.5)] transition-transform duration-300 hover:scale-105 md:bottom-7 md:right-7"
      style={{ height: "3.25rem", width: "3.25rem" }}
    >
      <WhatsAppIcon className="h-6 w-6" />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-sm bg-forest-950 px-3 py-2 text-[0.7rem] font-medium text-cream-50 opacity-0 transition-opacity group-hover:opacity-100 lg:block">
        {siteConfig.phoneDisplay}
      </span>
    </a>
  );
}
