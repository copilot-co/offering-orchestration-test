import { beforeEach, describe, expect, it } from "vitest";
import { createInvoice } from "../src/billing/invoice";
import { resetInventory } from "../src/inventory/inventory";
import { checkout, resetOrders } from "../src/orders/orders";

describe("GOAT X2 launch offer billing", () => {
  beforeEach(() => {
    resetInventory();
    resetOrders();
  });

  it("credits the first month for a GOAT X2 on GOAT eSIM Unlimited", () => {
    const order = checkout({
      customerId: "c-1",
      planId: "goat-esim-unlimited",
      items: [{ sku: "GOAT-X2-128", quantity: 1 }],
    });

    const invoice = createInvoice(order);

    expect(invoice.deviceChargeCents).toBe(107892);
    expect(invoice.firstMonthPlanCents).toBe(6500);
    expect(invoice.launchCreditCents).toBe(6500);
    expect(invoice.amountDueCents).toBe(107892);
    expect(invoice.amountDueDisplay).toBe("$1078.92");
  });

  it("gives no credit for a GOAT X2 on another plan", () => {
    const order = checkout({
      customerId: "c-2",
      planId: "goat-plus",
      items: [{ sku: "GOAT-X2-256", quantity: 1 }],
    });

    const invoice = createInvoice(order);

    expect(invoice.launchCreditCents).toBe(0);
    expect(invoice.amountDueCents).toBe(118692 + 4500);
  });

  it("gives no credit for another phone on GOAT eSIM Unlimited", () => {
    const order = checkout({
      customerId: "c-3",
      planId: "goat-esim-unlimited",
      items: [{ sku: "GOAT-X1-128", quantity: 1 }],
    });

    const invoice = createInvoice(order);

    expect(invoice.launchCreditCents).toBe(0);
    expect(invoice.amountDueCents).toBe(86292 + 6500);
  });
});
