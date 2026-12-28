import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPhoneDisplay(phone: string): string {
  return phone.replace(/\s/g, " ").trim();
}

export { getWhatsAppLink } from "./whatsapp.ts";

/** International tel: link, always `tel:+91XXXXXXXXXX`, whatever form the stored number takes. */
export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const national = digits.length > 10 ? digits.slice(-10) : digits;
  return `tel:+91${national}`;
}
