import { formatCents } from "../money";
import { orderTotals, SALES_TAX_PERCENT } from "../pricing";
import type { Phone, Plan } from "../types";

interface OrderSummaryProps {
  phone: Phone;
  plan: Plan;
  quantity: number;
}

export function OrderSummary({ phone, plan, quantity }: OrderSummaryProps) {
  const totals = orderTotals(phone.priceCents, quantity);

  return (
    <aside className="summary" aria-labelledby="summary-heading">
      <h3 id="summary-heading">Order summary</h3>
      <dl>
        <dt>
          {phone.name} {phone.storageGb}GB x {quantity}
        </dt>
        <dd>{formatCents(totals.subtotalCents)}</dd>
        <dt className="muted">Subtotal</dt>
        <dd>{formatCents(totals.subtotalCents)}</dd>
        <dt className="muted">Tax ({SALES_TAX_PERCENT}%)</dt>
        <dd>{formatCents(totals.taxCents)}</dd>
        <dt className="total">Total today</dt>
        <dd className="total">{formatCents(totals.totalCents)}</dd>
        <dt className="muted">{plan.name}</dt>
        <dd className="muted">{formatCents(plan.monthlyCents)} / mo</dd>
      </dl>
    </aside>
  );
}
