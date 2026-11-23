import type { OrderRequest, Phone, PlacedOrder, Plan } from "./types";

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error ?? "Request failed");
  }
  return body as T;
}

export function fetchPhones(): Promise<Phone[]> {
  return getJson<Phone[]>("/api/phones");
}

export function fetchPlans(): Promise<Plan[]> {
  return getJson<Plan[]>("/api/plans");
}

export function placeOrder(request: OrderRequest): Promise<PlacedOrder> {
  return getJson<PlacedOrder>("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerId: request.customerId,
      planId: request.planId,
      items: [{ sku: request.sku, quantity: request.quantity }],
    }),
  });
}
