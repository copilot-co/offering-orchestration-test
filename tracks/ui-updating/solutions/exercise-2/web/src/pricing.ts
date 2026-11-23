// Order math for the storefront, in integer cents. Matches the API: 8 percent sales tax on the
// device subtotal, rounded to the nearest cent. The plan is billed monthly and is not taxed here.
export const SALES_TAX_PERCENT = 8;

export interface OrderTotals {
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

export function orderTotals(unitPriceCents: number, quantity: number): OrderTotals {
  const subtotalCents = unitPriceCents * quantity;
  const taxCents = Math.round((subtotalCents * SALES_TAX_PERCENT) / 100);
  return { subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}
