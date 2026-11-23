import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchPhones, fetchPlans, placeOrder } from "../api";
import { groupProducts } from "../products";
import type { CartItem, OrderRequest, Phone, PlacedOrder, Plan } from "../types";
import { CheckoutForm } from "./CheckoutForm";
import { Header } from "./Header";
import { OrderConfirmation } from "./OrderConfirmation";
import { OrderSummary } from "./OrderSummary";
import { PhoneList } from "./PhoneList";
import { compatiblePlans, ProductPage } from "./ProductPage";

export function App() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [productName, setProductName] = useState<string | null>(null);
  const [sku, setSku] = useState("");
  const [planId, setPlanId] = useState("");
  const [cart, setCart] = useState<CartItem | null>(null);
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const products = useMemo(() => groupProducts(phones), [phones]);
  const product = products.find((item) => item.name === productName) ?? products[0];

  const load = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    Promise.all([fetchPhones(), fetchPlans()])
      .then(([loadedPhones, loadedPlans]) => {
        setPhones(loadedPhones);
        setPlans(loadedPlans);
      })
      .catch((error: Error) => setLoadError(error.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  // Keep the selected SKU and plan valid for the selected product.
  useEffect(() => {
    if (!product) return;
    const phone = product.options.find((option) => option.sku === sku) ?? product.options[0];
    if (phone.sku !== sku) setSku(phone.sku);
    const allowed = compatiblePlans(plans, phone.supports5g);
    if (allowed.length > 0 && !allowed.some((plan) => plan.id === planId)) setPlanId(allowed[0].id);
  }, [product, plans, sku, planId]);

  function selectProduct(name: string) {
    setProductName(name);
    setSku("");
  }

  async function handleOrder(request: OrderRequest) {
    setSubmitting(true);
    setOrderError(null);
    try {
      setOrder(await placeOrder(request));
    } catch (error) {
      setOrder(null);
      setOrderError((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  const cartPhone = cart && phones.find((phone) => phone.sku === cart.sku);
  const cartPlan = cart && plans.find((plan) => plan.id === cart.planId);

  return (
    <>
      <Header cartCount={cart ? cart.quantity : 0} />
      <main>
        {loading && (
          <div className="loading" role="status">
            <span className="visually-hidden">Loading the store...</span>
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
        )}
        {loadError && (
          <div role="alert" className="panel">
            <p className="error-text">Error: Could not load phones. {loadError}</p>
            <button type="button" className="button button-secondary" onClick={load}>
              Try again
            </button>
          </div>
        )}
        {!loading && !loadError && product && (
          <>
            <ProductPage
              product={product}
              plans={plans}
              sku={sku}
              planId={planId}
              onSkuChange={setSku}
              onPlanChange={setPlanId}
              onAddToCart={() => setCart({ sku, planId, quantity: 1 })}
            />
            <PhoneList products={products} onSelect={selectProduct} />
            <section id="checkout" className="panel" aria-labelledby="checkout-heading">
              <h2 id="checkout-heading" className="section-title">
                Checkout
              </h2>
              {cart && cartPhone && cartPlan ? (
                <div className="checkout">
                  <CheckoutForm cart={cart} submitting={submitting} onSubmit={handleOrder} />
                  <OrderSummary phone={cartPhone} plan={cartPlan} quantity={cart.quantity} />
                </div>
              ) : (
                <p className="muted">Your cart is empty. Choose a phone and select Add to cart.</p>
              )}
              <OrderConfirmation order={order} error={orderError} />
            </section>
          </>
        )}
      </main>
    </>
  );
}
