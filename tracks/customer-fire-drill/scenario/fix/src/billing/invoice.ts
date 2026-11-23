import type { Order } from "../orders/orders";
import { getPlan } from "../plans/plans";
import { formatCents } from "../shared/money";

/** Monthly plan discount, in cents, for customers who pay by autopay. */
export const AUTOPAY_DISCOUNT_CENTS = 500;

export interface Invoice {
  orderId: string;
  customerId: string;
  deviceChargeCents: number;
  autopayDiscountCents: number;
  firstMonthPlanCents: number;
  amountDueCents: number;
  amountDueDisplay: string;
}

/**
 * The first invoice covers the device order total plus the first month of the plan.
 * Customers on autopay get AUTOPAY_DISCOUNT_CENTS off the monthly plan price.
 */
export function createInvoice(order: Order): Invoice {
  const plan = getPlan(order.planId);
  const deviceChargeCents = order.totalCents;
  const autopayDiscountCents = order.autopay ? AUTOPAY_DISCOUNT_CENTS : 0;
  const firstMonthPlanCents = plan.monthlyCents - autopayDiscountCents;
  const amountDueCents = deviceChargeCents + firstMonthPlanCents;
  return {
    orderId: order.id,
    customerId: order.customerId,
    deviceChargeCents,
    autopayDiscountCents,
    firstMonthPlanCents,
    amountDueCents,
    amountDueDisplay: formatCents(amountDueCents),
  };
}
