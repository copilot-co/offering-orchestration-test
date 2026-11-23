import { beforeEach, describe, expect, it } from "vitest";
import { creditFor, totalCreditCents } from "../src/billing/credits";
import { resetInventory } from "../src/inventory/inventory";
import { checkout, resetOrders } from "../src/orders/orders";

describe("autopay credits", () => {
  beforeEach(() => {
    resetInventory();
    resetOrders();
  });

  it("credits an autopay customer twice the discount they were overcharged", () => {
    const order = checkout({
      customerId: "c-1",
      planId: "goat-plus",
      autopay: true,
      items: [{ sku: "GOAT-X1-128", quantity: 1 }],
    });

    const credit = creditFor(order, 91292);

    expect(credit.correctCents).toBe(90292);
    expect(credit.creditCents).toBe(1000);
  });

  it("owes nothing when the charge was correct", () => {
    const order = checkout({
      customerId: "c-2",
      planId: "goat-basic",
      items: [{ sku: "GOAT-LITE-64", quantity: 1 }],
    });

    expect(creditFor(order, 40192).creditCents).toBe(0);
  });

  it("adds credits in whole cents", () => {
    const plus = checkout({
      customerId: "c-3",
      planId: "goat-plus",
      autopay: true,
      items: [{ sku: "GOAT-X1-128", quantity: 1 }],
    });
    const basic = checkout({
      customerId: "c-4",
      planId: "goat-basic",
      autopay: true,
      items: [{ sku: "GOAT-LITE-64", quantity: 1 }],
    });

    expect(totalCreditCents([creditFor(plus, 91292), creditFor(basic, 40692)])).toBe(2000);
  });

  it("rejects a charge that is not whole cents", () => {
    const order = checkout({
      customerId: "c-5",
      planId: "goat-basic",
      items: [{ sku: "GOAT-LITE-64", quantity: 1 }],
    });

    expect(() => creditFor(order, 401.92)).toThrow(/whole cents/);
  });
});
