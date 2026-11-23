import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { availableUnits, resetInventory } from "../src/inventory/inventory";
import { checkout, resetOrders } from "../src/orders/orders";
import { ValidationError } from "../src/shared/errors";

describe("GOAT X2 launch week purchase limit", () => {
  beforeEach(() => {
    resetInventory();
    resetOrders();
  });

  it("allows 2 GOAT X2 units across both SKUs", () => {
    const order = checkout({
      customerId: "c-1",
      planId: "goat-esim-unlimited",
      items: [
        { sku: "GOAT-X2-128", quantity: 1 },
        { sku: "GOAT-X2-256", quantity: 1 },
      ],
    });

    expect(order.lines).toHaveLength(2);
  });

  it("rejects 3 GOAT X2 units across both SKUs and reserves no stock", () => {
    expect(() =>
      checkout({
        customerId: "c-2",
        planId: "goat-esim-unlimited",
        items: [
          { sku: "GOAT-X2-128", quantity: 2 },
          { sku: "GOAT-X2-256", quantity: 1 },
        ],
      }),
    ).toThrow(ValidationError);

    expect(availableUnits("GOAT-X2-128")).toBe(300);
    expect(availableUnits("GOAT-X2-256")).toBe(150);
  });

  it("does not limit other phones", () => {
    const order = checkout({
      customerId: "c-3",
      planId: "goat-plus",
      items: [{ sku: "GOAT-X1-128", quantity: 3 }],
    });

    expect(order.lines[0].quantity).toBe(3);
  });

  it("returns 400 from POST /api/orders", async () => {
    const response = await request(createApp())
      .post("/api/orders")
      .send({ customerId: "c-4", planId: "goat-esim-unlimited", items: [{ sku: "GOAT-X2-256", quantity: 3 }] });

    expect(response.status).toBe(400);
    expect(availableUnits("GOAT-X2-256")).toBe(150);
  });
});
