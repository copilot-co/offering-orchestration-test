import { beforeEach, describe, expect, it } from "vitest";
import { availableUnits, resetInventory } from "../src/inventory/inventory";
import { checkout, resetOrders } from "../src/orders/orders";

describe("GOAT X2 checkout", () => {
  beforeEach(() => {
    resetInventory();
    resetOrders();
  });

  it("checks out a GOAT X2 on GOAT eSIM Unlimited with sales tax", () => {
    const order = checkout({
      customerId: "c-x2",
      planId: "goat-esim-unlimited",
      items: [{ sku: "GOAT-X2-128", quantity: 1 }],
    });

    expect(order.subtotalCents).toBe(99900);
    expect(order.taxCents).toBe(7992);
    expect(order.totalCents).toBe(107892);
    expect(availableUnits("GOAT-X2-128")).toBe(299);
  });

  it("rejects GOAT eSIM Unlimited for the GOAT Lite", () => {
    expect(() =>
      checkout({
        customerId: "c-x2",
        planId: "goat-esim-unlimited",
        items: [{ sku: "GOAT-LITE-64", quantity: 1 }],
      }),
    ).toThrow(/does not support/);
  });
});
