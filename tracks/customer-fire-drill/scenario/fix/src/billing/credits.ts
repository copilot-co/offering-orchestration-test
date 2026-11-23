import type { Order } from "../orders/orders";
import { createInvoice } from "./invoice";

export interface Credit {
  orderId: string;
  customerId: string;
  chargedCents: number;
  correctCents: number;
  creditCents: number;
}

/**
 * Compares what a customer was charged with the corrected first invoice.
 * The credit is the difference, and never negative.
 */
export function creditFor(order: Order, chargedCents: number): Credit {
  if (!Number.isInteger(chargedCents)) {
    throw new Error(`chargedCents must be whole cents, received ${chargedCents}`);
  }
  const correctCents = createInvoice(order).amountDueCents;
  return {
    orderId: order.id,
    customerId: order.customerId,
    chargedCents,
    correctCents,
    creditCents: Math.max(0, chargedCents - correctCents),
  };
}

export function totalCreditCents(credits: Credit[]): number {
  return credits.reduce((sum, credit) => sum + credit.creditCents, 0);
}
