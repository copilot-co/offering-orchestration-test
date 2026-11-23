import type { TicketCategory } from "./tickets";

/** A ticket as exported from the support desk, for example in data/support-tickets.json. */
export interface SupportTicketRecord {
  id: string;
  createdAt: string;
  customerId: string;
  name: string;
  email: string;
  phone: string;
  cardLast4?: string;
  category: TicketCategory;
  planId?: string;
  orderId?: string;
  subject: string;
  body: string;
  status: "open" | "closed";
}

export type RedactedTicket = Omit<SupportTicketRecord, "name" | "email" | "phone" | "cardLast4">;

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE = /(?:\+?1[\s.-]?)?(?:\(\d{3}\)\s?|\b\d{3}[\s.-])?\b\d{3}[\s.-]\d{4}\b/g;
const CARD_NUMBER = /\b(?:\d[ -]?){13,19}\b/g;
const CARD_LAST4 = /\b(ending(?: in)?|last (?:4|four)(?: digits)?(?: are| is)?:?)\s*\d{4}\b/gi;

/** Redacts emails, phone numbers, and card digits from free text. */
export function redactText(text: string): string {
  return text
    .replace(EMAIL, "[email]")
    .replace(CARD_NUMBER, "[card]")
    .replace(CARD_LAST4, "$1 [card]")
    .replace(PHONE, "[phone]");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Drops personal fields and redacts the subject and body, including the customer's own name. */
export function redactTicket(ticket: SupportTicketRecord): RedactedTicket {
  const { name, email: _email, phone: _phone, cardLast4: _card, ...rest } = ticket;
  const nameParts = name.split(/\s+/).filter((part) => part.length > 1);
  const redactNames = (text: string) =>
    nameParts.reduce(
      (out, part) => out.replace(new RegExp(`\\b${escapeRegExp(part)}\\b`, "g"), "[name]"),
      text,
    );
  return {
    ...rest,
    subject: redactNames(redactText(rest.subject)),
    body: redactNames(redactText(rest.body)),
  };
}
