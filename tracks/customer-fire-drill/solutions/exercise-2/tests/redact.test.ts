import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { redactText, redactTicket, type SupportTicketRecord } from "../src/support/redact";

const exported = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", "support-tickets.json"), "utf8"),
) as { tickets: SupportTicketRecord[] };

describe("redaction", () => {
  it("redacts emails, phone numbers, and card digits", () => {
    expect(redactText("Email dana.lee@example.com or call 312-555-0147.")).toBe(
      "Email [email] or call [phone].",
    );
    expect(redactText("Call (415) 555-0163 or 555-0110.")).toBe("Call [phone] or [phone].");
    expect(redactText("My card ending 4417 was charged.")).toBe("My card ending [card] was charged.");
    expect(redactText("Card 4111 1111 1111 1111")).toBe("Card [card]");
  });

  it("keeps amounts, dates, and order IDs", () => {
    const text = "Order GOAT-1030 on 2026-11-18 was $50.00 instead of $40.00.";
    expect(redactText(text)).toBe(text);
  });

  it("drops personal fields and the customer's name", () => {
    const redacted = redactTicket({
      id: "T-1",
      createdAt: "2026-11-18T09:00:00Z",
      customerId: "c-1",
      name: "Dana Lee",
      email: "dana.lee@example.com",
      phone: "555-0101",
      cardLast4: "4417",
      category: "billing",
      subject: "Autopay question",
      body: "Card ending 4417. Thanks, Dana",
      status: "open",
    });

    expect(redacted).not.toHaveProperty("name");
    expect(redacted).not.toHaveProperty("email");
    expect(redacted).not.toHaveProperty("phone");
    expect(redacted).not.toHaveProperty("cardLast4");
    expect(redacted.customerId).toBe("c-1");
    expect(redacted.body).toBe("Card ending [card]. Thanks, [name]");
  });

  it("leaves no personal data in the exported tickets", () => {
    for (const ticket of exported.tickets) {
      const text = JSON.stringify(redactTicket(ticket));
      expect(text).not.toContain(ticket.email);
      expect(text).not.toContain(ticket.phone);
      expect(text).not.toContain(ticket.name.split(" ")[0]);
      expect(text).not.toMatch(/@|555-01/);
    }
  });
});
