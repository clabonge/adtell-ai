import { auditPath } from "@/content/nav";
import { site } from "@/content/site";

/**
 * Public scheduling link. Leave NEXT_PUBLIC_BOOKING_URL unset to hide it.
 * The value is inlined at build time. Do not commit a URL.
 */
export const bookingLinkLabel = "Pick a time";

/** Clean public booking page. The CFO brief prints this instead of a raw scheduler URL. */
export const briefBookingUrl = "https://bookings.cloud.microsoft/book/Adtellai@adtell.com/";

export function auditFormUrl(): string {
  return new URL(auditPath, site.url).toString();
}

/** Print, PDF, and signature line. No phone number. The scheduling line appears only when a booking URL is set. */
export function publicContactLine(): string {
  const booking = bookingUrl();
  const audit = `Request a free AI audit: ${auditFormUrl()}`;
  const base = `${site.name}. ${site.email}. ${audit}`;
  if (!booking) return `${base}.`;
  return `${base}. ${bookingLinkLabel}: ${booking}`;
}

export function bookingUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_BOOKING_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Print and PDF line for the CFO brief. Uses the clean booking URL when scheduling is enabled. */
export function briefContactLine(): string {
  const audit = `Request a free AI audit: ${auditFormUrl()}`;
  const base = `${site.name}. ${site.email}. ${audit}`;
  if (!bookingUrl()) return `${base}.`;
  return `${base}. ${bookingLinkLabel}: ${briefBookingUrl}`;
}

/** One line for the confirmation email. Null when the link is hidden. */
export function bookingConfirmationLine(): string | null {
  const url = bookingUrl();
  if (!url) return null;
  return `${bookingLinkLabel}: ${url}`;
}
