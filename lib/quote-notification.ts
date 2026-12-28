/**
 * Send a notification email to the business when someone
 * requests a quote, including all form fields and a CSV attachment.
 */

import nodemailer from "nodemailer";
import { CUSTOMER_TYPES, dialable } from "./quoteValidation";
import { safeCell } from "./safeCell";

/**
 * Sender and recipient come only from env (QUOTE_FROM_EMAIL, QUOTE_NOTIFY_EMAIL, GMAIL_APP_PASSWORD).
 * There are deliberately no defaults: if any is unset the email is skipped and logged, never sent anywhere else.
 */

export type QuoteSubmission = {
  name: string;
  phone: string;
  email: string;
  customerType: string;
  productCategory: string;
  items: string;
  quantity: string;
  delivery: string;
  additionalNotes: string;
  /** Lead reference shown to the customer, e.g. HM-261011-4F7K */
  reference?: string;
  /** Delivery town or site, free text from the customer. */
  deliveryLocation?: string;
  /** YYYY-MM-DD the customer needs the material by. */
  neededBy?: string;
  /** Product the enquiry started from (slug), when the visitor came from a product page. */
  productSlug?: string;
  /** First page of the visit and how the visitor arrived, so enquiries can be traced to a landing page. */
  landingPage?: string;
  trafficSource?: string;
  pin?: string;
  business?: string;
  /** The language the form was filled in. */
  language?: string;
  /** This visit's channel and the first one we know of (lib/attribution.ts). */
  channel?: string;
  firstChannel?: string;
  firstLanding?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  /** One optional photo or specification sheet, already checked by the action. */
  attachment?: { filename: string; contentType: string; content: Buffer } | null;
};

/** Escape a CSV field (wrap in quotes if needed, escape " as "") */
function csvEscape(value: string): string {
  const s = safeCell(value).replace(/"/g, '""');
  if (/[",\r\n]/.test(s)) return `"${s}"`;
  return s;
}

/** Build CSV content: header row + one data row */
function buildQuoteCsv(data: QuoteSubmission): string {
  const header = [
    "name",
    "phone number",
    "email",
    "customer type",
    "product category",
    "items/products needed",
    "quantity",
    "delivery",
    "delivery location",
    "needed by",
    "additional notes",
    "product",
    "landing page",
    "traffic source",
    "attachment",
    "pin code",
    "business name",
    "language",
    "channel",
    "first channel",
  ].join(",");

  const row = [
    csvEscape(data.name),
    csvEscape(data.phone),
    csvEscape(data.email),
    csvEscape(data.customerType),
    csvEscape(data.productCategory),
    csvEscape(data.items),
    csvEscape(data.quantity),
    csvEscape(data.delivery),
    csvEscape(data.deliveryLocation ?? ""),
    csvEscape(data.neededBy ?? ""),
    csvEscape(data.additionalNotes),
    csvEscape(data.productSlug ?? ""),
    csvEscape(data.landingPage ?? ""),
    csvEscape(data.trafficSource ?? ""),
    csvEscape(data.attachment?.filename ?? ""),
    csvEscape(data.pin ?? ""),
    csvEscape(data.business ?? ""),
    csvEscape(data.language ?? ""),
    csvEscape(data.channel ?? ""),
    csvEscape(data.firstChannel ?? ""),
  ].join(",");

  return `${header}\r\n${row}`;
}

const DELIVERY_LABELS: Record<string, string> = {
  pickup: "Pickup from warehouse",
  delivery: "Delivery required",
  flexible: "Flexible",
};

export type SendQuoteNotificationResult =
  | { success: true }
  | { success: false; error: string; /** Email is not configured: nothing was attempted. */ skipped?: boolean };

/**
 * Email the shop (QUOTE_NOTIFY_EMAIL) the quote details, the rate shared with the customer, and a CSV attachment.
 * Fail-soft: when email env is not set this logs once and returns `skipped`, it never throws and never sends.
 */
export async function sendQuoteNotification(
  data: QuoteSubmission,
  rateSharedWithCustomer?: string
): Promise<SendQuoteNotificationResult> {
  const appPassword = process.env.GMAIL_APP_PASSWORD;
  const QUOTE_FROM_EMAIL = process.env.QUOTE_FROM_EMAIL?.trim();
  const QUOTE_NOTIFY_EMAIL = process.env.QUOTE_NOTIFY_EMAIL?.trim();
  if (!appPassword || !QUOTE_FROM_EMAIL || !QUOTE_NOTIFY_EMAIL) {
    console.warn("[quote] email not configured (QUOTE_FROM_EMAIL / QUOTE_NOTIFY_EMAIL / GMAIL_APP_PASSWORD): notification skipped");
    return { success: false, error: "Email is not configured.", skipped: true };
  }

  const csvContent = buildQuoteCsv(data);
  const customerTypeLabel = data.customerType ? (CUSTOMER_TYPES[data.customerType as keyof typeof CUSTOMER_TYPES]?.[0] ?? data.customerType) : "—";
  const deliveryLabel = data.delivery ? (DELIVERY_LABELS[data.delivery] ?? data.delivery) : "—";

  const lines = [
    "New quote request from website" + (data.reference ? " (" + data.reference + ")" : ""),
    "",
    "Name: " + data.name,
    "Phone number: " + data.phone,
    "Email: " + data.email,
    "Business: " + (data.business || "—"),
    "Customer type: " + customerTypeLabel,
    "Product category: " + (data.productCategory || "—"),
    "Items/products needed: " + (data.items.includes("\n") ? "\n" + data.items : data.items),
    "Quantity: " + (data.quantity || "—"),
    "Delivery: " + deliveryLabel,
    "Delivery location: " + ([data.deliveryLocation, data.pin].filter(Boolean).join(", ") || "—"),
    "Needed by: " + (data.neededBy || "—"),
    "Additional notes: " + (data.additionalNotes || "—"),
    "Started from product: " + (data.productSlug || "—"),
    "Landing page: " + (data.landingPage || "—"),
    "How they arrived: " + (data.trafficSource || "—") + (data.channel ? " (" + data.channel + ")" : ""),
    "First visit came from: " + (data.firstChannel || "—"),
    "Form filled in: " + (data.language || "—"),
    "Attachment: " + (data.attachment ? data.attachment.filename + " (attached)" : "none"),
    "",
    "Call back: tel:" + dialable(data.phone),
    "WhatsApp: https://wa.me/" + dialable(data.phone).slice(1),
  ];
  if (rateSharedWithCustomer?.trim()) {
    lines.push("", "---", "Price/rate shared with customer (in their catalog email):", "", rateSharedWithCustomer.trim());
  }
  const text = lines.join("\n");

  const filename = `quote-${Date.now()}-${data.name.replace(/[^a-zA-Z0-9]/g, "-").slice(0, 20)}.csv`;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
      auth: {
        user: QUOTE_FROM_EMAIL,
        pass: appPassword.replace(/\s/g, ""),
      },
    });

    await transporter.sendMail({
      from: `"HM Ibrahim & Co" <${QUOTE_FROM_EMAIL}>`,
      to: QUOTE_NOTIFY_EMAIL,
      replyTo: data.email || undefined,
      subject: `${data.reference ? "[" + data.reference + "] " : ""}New quote: ${data.name}, ${data.phone} — ${data.items.replace(/\n/g, "; ").slice(0, 50)}${data.items.length > 50 ? "…" : ""}`,
      text,
      attachments: [
        {
          filename,
          content: csvContent,
        },
        ...(data.attachment
          ? [{ filename: data.attachment.filename, content: data.attachment.content, contentType: data.attachment.contentType }]
          : []),
      ],
    });

    return { success: true };
  } catch (e) {
    console.error("Quote notification email error:", e);
    return { success: false, error: "Failed to send notification email." };
  }
}
