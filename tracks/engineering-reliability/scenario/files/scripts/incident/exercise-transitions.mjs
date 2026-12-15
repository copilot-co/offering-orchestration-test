#!/usr/bin/env node

import console from "node:console";
import process from "node:process";
import { URL } from "node:url";

const baseUrl = process.env.API_URL ?? "http://127.0.0.1:3001";

async function request(path, body, method = body === undefined ? "GET" : "POST") {
  const response = await globalThis.fetch(new URL(path, baseUrl), {
    method,
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(`${response.status} ${path}: ${JSON.stringify(payload)}`);
  }
  return payload;
}

async function runPath(label, transitions) {
  const product = await request("/api/products", {
    name: `Transition check ${Date.now()} ${label}`,
    sku: `CHECK-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    category: "Training",
    priceCents: 100,
    description: "Temporary product used by the training transition check.",
  });
  const productId = product.id;
  await request(`/api/inventory/${productId}/adjustments`, {
    delta: 10,
    reason: "Transition check opening stock",
  });
  const order = await request("/api/orders", {
    items: [{ productId, quantity: 3 }],
  });
  const before = await request(`/api/inventory/${productId}`);
  for (const transition of transitions) {
    await request(`/api/orders/${order.id}/${transition}`, undefined, "POST");
  }
  const after = await request(`/api/inventory/${productId}`);
  const allAdjustments = await request(`/api/inventory/adjustments?productId=${productId}`);
  const linked = allAdjustments.filter((entry) => entry.orderId === order.id);
  console.log(JSON.stringify({
    path: label,
    orderId: order.id,
    stockBefore: before.quantity,
    stockAfter: after.quantity,
    orderLinkedAdjustments: linked.map(({ delta, reason, orderId }) => ({ delta, reason, orderId })),
  }, null, 2));
}

await runPath("pending-confirmed-fulfilled", ["confirm", "fulfill"]);
await runPath("pending-cancelled", ["cancel"]);
await runPath("pending-confirmed-cancelled", ["confirm", "cancel"]);
