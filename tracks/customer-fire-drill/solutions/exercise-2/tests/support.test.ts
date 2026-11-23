import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { listTickets, openTicket, resetTickets } from "../src/support/tickets";

describe("support ticket filter", () => {
  const app = createApp();

  beforeEach(() => {
    resetTickets();
    openTicket({ customerId: "c-1", category: "billing", subject: "Autopay charge" });
    openTicket({ customerId: "c-2", category: "network", subject: "Outage downtown" });
    openTicket({ customerId: "c-3", category: "billing", subject: "Paper invoice" });
  });

  it("filters tickets by category", () => {
    expect(listTickets({ category: "billing" }).map((t) => t.customerId)).toEqual(["c-1", "c-3"]);
    expect(listTickets()).toHaveLength(3);
  });

  it("returns only billing tickets from GET /api/tickets?category=billing", async () => {
    const response = await request(app).get("/api/tickets?category=billing");
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body.every((t: { category: string }) => t.category === "billing")).toBe(true);
  });

  it("returns every ticket without a category", async () => {
    const response = await request(app).get("/api/tickets");
    expect(response.body).toHaveLength(3);
  });

  it("rejects an unknown category with 400", async () => {
    const response = await request(app).get("/api/tickets?category=other");
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/Unknown category/);
  });
});
