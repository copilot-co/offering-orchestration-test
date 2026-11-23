import { formatCents } from "../money";
import { features, type Product } from "../products";
import type { Plan } from "../types";
import { StorageSelector } from "./StorageSelector";

interface ProductPageProps {
  product: Product;
  plans: Plan[];
  sku: string;
  planId: string;
  onSkuChange: (sku: string) => void;
  onPlanChange: (planId: string) => void;
  onAddToCart: () => void;
}

export function compatiblePlans(plans: Plan[], supports5g: boolean): Plan[] {
  return plans.filter((plan) => supports5g || !plan.requires5g);
}

export function ProductPage({ product, plans, sku, planId, onSkuChange, onPlanChange, onAddToCart }: ProductPageProps) {
  const phone = product.options.find((option) => option.sku === sku) ?? product.options[0];
  const badges = features(phone);
  const available = phone.inStock > 0;

  return (
    <section className="panel product" aria-labelledby="product-name">
      <div className="product-image" role="img" aria-label={`${product.name} phone, front view`} />
      <div className="product-details">
        {badges.length > 0 && <span className="badge">{badges.join(" + ")}</span>}
        <h2 id="product-name" className="product-name">
          {product.name}
        </h2>
        <p className="product-price">{formatCents(phone.priceCents)}</p>
        <StorageSelector name="storage" options={product.options} value={phone.sku} onChange={onSkuChange} />
        <div className="field">
          <label className="field-label" htmlFor="plan">
            Plan
          </label>
          <select id="plan" value={planId} onChange={(event) => onPlanChange(event.target.value)}>
            {compatiblePlans(plans, phone.supports5g).map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}, {formatCents(plan.monthlyCents)} / month
              </option>
            ))}
          </select>
        </div>
        <div className="product-actions">
          <button type="button" className="button button-block" disabled={!available} onClick={onAddToCart}>
            Add to cart
          </button>
          <p className="muted">{available ? `In stock: ${phone.inStock} units.` : "Out of stock"}</p>
        </div>
      </div>
    </section>
  );
}
