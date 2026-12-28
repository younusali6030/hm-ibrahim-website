/** The only place a WhatsApp link is made. The visitor always presses send; nothing is ever sent for them. */
export function getWhatsAppLink(phone: string, message?: string): string {
  const base = `https://wa.me/${phone.replace(/\D/g, "")}`;
  return message?.trim() ? `${base}?text=${encodeURIComponent(message.trim())}` : base;
}
