import { beforeEach, describe, expect, it } from "vitest";
import { createInvoice } from "../src/billing/invoice";
import { resetInventory } from "../src/inventory/inventory";
import { checkout, resetOrders } from "../src/orders/orders";

describe("billing", () => {
  beforeEach(() => {
    resetInventory();
    resetOrders();
  });

  it("charges the device total including tax plus the first month of the plan", () => {
    const order = checkout({
      customerId: "c-1",
      planId: "goat-plus",
      items: [{ sku: "GOAT-X1-128", quantity: 1 }],
    });

    const invoice = createInvoice(order);

    expect(invoice.deviceChargeCents).toBe(86292);
    expect(invoice.firstMonthPlanCents).toBe(4500);
    expect(invoice.amountDueCents).toBe(90792);
    expect(invoice.amountDueDisplay).toBe("$907.92");
  });

  it("gives no autopay discount when autopay is off", () => {
    const order = checkout({
      customerId: "c-2",
      planId: "goat-basic",
      items: [{ sku: "GOAT-LITE-64", quantity: 1 }],
    });

    const invoice = createInvoice(order);

    expect(order.autopay).toBe(false);
    expect(invoice.autopayDiscountCents).toBe(0);
    expect(invoice.firstMonthPlanCents).toBe(2500);
  });

  it("records the autopay discount in whole cents", () => {
    const order = checkout({
      customerId: "c-3",
      planId: "goat-unlimited",
      autopay: true,
      items: [{ sku: "GOAT-X1-256", quantity: 1 }],
    });

    const invoice = createInvoice(order);

    expect(invoice.autopayDiscountCents).toBe(500);
    expect(invoice.deviceChargeCents).toBe(97092);
  });
});
