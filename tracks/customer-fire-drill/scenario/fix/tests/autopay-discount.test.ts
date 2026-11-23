import { beforeEach, describe, expect, it } from "vitest";
import { AUTOPAY_DISCOUNT_CENTS, createInvoice } from "../src/billing/invoice";
import { resetInventory } from "../src/inventory/inventory";
import { checkout, resetOrders } from "../src/orders/orders";

describe("autopay discount", () => {
  beforeEach(() => {
    resetInventory();
    resetOrders();
  });

  it("takes the discount off the first month of the plan", () => {
    const order = checkout({
      customerId: "c-1",
      planId: "goat-plus",
      autopay: true,
      items: [{ sku: "GOAT-X1-128", quantity: 1 }],
    });

    const invoice = createInvoice(order);

    expect(invoice.autopayDiscountCents).toBe(AUTOPAY_DISCOUNT_CENTS);
    expect(invoice.firstMonthPlanCents).toBe(4000);
    expect(invoice.amountDueCents).toBe(90292);
    expect(invoice.amountDueDisplay).toBe("$902.92");
  });

  it("never charges more than the plan price", () => {
    const order = checkout({
      customerId: "c-2",
      planId: "goat-basic",
      autopay: true,
      items: [{ sku: "GOAT-LITE-64", quantity: 1 }],
    });

    expect(createInvoice(order).firstMonthPlanCents).toBeLessThan(2500);
  });
});
