import { launchCreditCents } from "../launch/x2";
import type { Order } from "../orders/orders";
import { getPlan } from "../plans/plans";
import { formatCents } from "../shared/money";

export interface Invoice {
  orderId: string;
  customerId: string;
  deviceChargeCents: number;
  firstMonthPlanCents: number;
  launchCreditCents: number;
  amountDueCents: number;
  amountDueDisplay: string;
}

/**
 * The first invoice covers the device order total plus the first month of the plan,
 * minus any launch credit.
 */
export function createInvoice(order: Order): Invoice {
  const plan = getPlan(order.planId);
  const deviceChargeCents = order.totalCents;
  const creditCents = launchCreditCents(order, plan);
  const amountDueCents = deviceChargeCents + plan.monthlyCents - creditCents;
  return {
    orderId: order.id,
    customerId: order.customerId,
    deviceChargeCents,
    firstMonthPlanCents: plan.monthlyCents,
    launchCreditCents: creditCents,
    amountDueCents,
    amountDueDisplay: formatCents(amountDueCents),
  };
}
