import { listPhones } from "../catalog/phones";
import { availableUnits } from "../inventory/inventory";
import type { Order } from "../orders/orders";
import { getPlan, type Plan } from "../plans/plans";

export const X2_SKUS: readonly string[] = ["GOAT-X2-128", "GOAT-X2-256"];
export const LAUNCH_PLAN_ID = "goat-esim-unlimited";

export interface LaunchPhone {
  sku: string;
  name: string;
  storageGb: number;
  priceCents: number;
  inStock: number;
}

export interface X2Launch {
  name: "GOAT X2";
  phones: LaunchPhone[];
  plan: Plan;
  offer: { planId: string; firstMonthCreditCents: number };
}

export function isX2Sku(sku: string): boolean {
  return X2_SKUS.includes(sku);
}

/**
 * Launch offer: the first month of GOAT eSIM Unlimited is credited when the order includes a GOAT X2.
 */
export function launchCreditCents(order: Order, plan: Plan): number {
  const qualifies = plan.id === LAUNCH_PLAN_ID && order.lines.some((line) => isX2Sku(line.sku));
  return qualifies ? plan.monthlyCents : 0;
}

export function x2Launch(): X2Launch {
  const plan = getPlan(LAUNCH_PLAN_ID);
  const phones = listPhones()
    .filter((phone) => isX2Sku(phone.sku))
    .map((phone) => ({
      sku: phone.sku,
      name: phone.name,
      storageGb: phone.storageGb,
      priceCents: phone.priceCents,
      inStock: availableUnits(phone.sku),
    }));
  return {
    name: "GOAT X2",
    phones,
    plan,
    offer: { planId: plan.id, firstMonthCreditCents: plan.monthlyCents },
  };
}
