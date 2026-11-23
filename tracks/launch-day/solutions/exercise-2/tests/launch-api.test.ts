import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { resetInventory } from "../src/inventory/inventory";
import { resetOrders } from "../src/orders/orders";

describe("GOAT X2 launch API", () => {
  const app = createApp();

  beforeEach(() => {
    resetInventory();
    resetOrders();
  });

  it("returns the launch page data from the contract", async () => {
    const response = await request(app).get("/api/launch/x2");

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("GOAT X2");
    expect(response.body.phones).toEqual([
      { sku: "GOAT-X2-128", name: "GOAT X2", storageGb: 128, priceCents: 99900, inStock: 300 },
      { sku: "GOAT-X2-256", name: "GOAT X2", storageGb: 256, priceCents: 109900, inStock: 150 },
    ]);
    expect(response.body.plan).toMatchObject({ id: "goat-esim-unlimited", monthlyCents: 6500 });
    expect(response.body.offer).toEqual({ planId: "goat-esim-unlimited", firstMonthCreditCents: 6500 });
  });

  it("includes the launch credit on the first invoice", async () => {
    const order = await request(app)
      .post("/api/orders")
      .send({ customerId: "c-9", planId: "goat-esim-unlimited", items: [{ sku: "GOAT-X2-256", quantity: 1 }] });
    expect(order.status).toBe(201);

    const invoice = await request(app).get(`/api/orders/${order.body.id}/invoice`);

    expect(invoice.body.launchCreditCents).toBe(6500);
    expect(invoice.body.amountDueCents).toBe(118692);
  });
});
