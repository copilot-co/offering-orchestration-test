import { useState, type FormEvent } from "react";
import type { CartItem, OrderRequest } from "../types";

interface CheckoutFormProps {
  cart: CartItem;
  submitting: boolean;
  onSubmit: (request: OrderRequest) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  customerId?: string;
  email?: string;
}

export function CheckoutForm({ cart, submitting, onSubmit }: CheckoutFormProps) {
  const [customerId, setCustomerId] = useState("");
  const [email, setEmail] = useState("");
  // Autopay and email are collected for the redesign but not sent: the order API does not take them yet.
  const [autopay, setAutopay] = useState(true);
  const [errors, setErrors] = useState<FieldErrors>({});

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: FieldErrors = {};
    if (!customerId.trim()) next.customerId = "Enter your customer ID";
    if (!EMAIL_PATTERN.test(email)) next.email = "Enter an email like name@example.com";
    setErrors(next);
    if (next.customerId || next.email) return;
    onSubmit({ customerId: customerId.trim(), sku: cart.sku, planId: cart.planId, quantity: cart.quantity });
  }

  return (
    <form className="checkout-form" onSubmit={handleSubmit} noValidate>
      <div>
        <p className="muted">Step 2 of 3: details</p>
        <div className="progress" aria-hidden="true">
          <div className="progress-value" style={{ width: "66%" }} />
        </div>
      </div>
      <div className="field">
        <label className="field-label" htmlFor="customer-id">
          Customer ID
        </label>
        <input
          id="customer-id"
          type="text"
          autoComplete="off"
          value={customerId}
          aria-invalid={errors.customerId ? true : undefined}
          aria-describedby={errors.customerId ? "customer-id-error" : undefined}
          onChange={(event) => setCustomerId(event.target.value)}
        />
        {errors.customerId && (
          <p id="customer-id-error" className="error-text">
            {errors.customerId}
          </p>
        )}
      </div>
      <div className="field">
        <label className="field-label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
          onChange={(event) => setEmail(event.target.value)}
        />
        {errors.email && (
          <p id="email-error" className="error-text">
            {errors.email}
          </p>
        )}
      </div>
      <label className="checkbox">
        <input type="checkbox" checked={autopay} onChange={(event) => setAutopay(event.target.checked)} />
        Use autopay
      </label>
      <p role="alert" className="visually-hidden">
        {errors.customerId || errors.email ? "Check the highlighted fields." : ""}
      </p>
      <button type="submit" className="button button-block" disabled={submitting}>
        {submitting ? "Placing order..." : "Place order"}
      </button>
    </form>
  );
}
