// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { X2Launch } from "../launch";
import { X2_COPY, X2LaunchPage } from "./X2LaunchPage";

const launch: X2Launch = {
  name: "GOAT X2",
  phones: [
    { sku: "GOAT-X2-128", name: "GOAT X2", storageGb: 128, priceCents: 99900, inStock: 300 },
    { sku: "GOAT-X2-256", name: "GOAT X2", storageGb: 256, priceCents: 109900, inStock: 0 },
  ],
  plan: { id: "goat-esim-unlimited", name: "GOAT eSIM Unlimited", monthlyCents: 6500 },
  offer: { planId: "goat-esim-unlimited", firstMonthCreditCents: 6500 },
};

function stubFetch(body: unknown, status = 200) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("X2LaunchPage", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("reads launch data from GET /api/launch/x2 only", async () => {
    const fetchMock = stubFetch(launch);
    render(<X2LaunchPage />);
    await screen.findByText(X2_COPY.subhead);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/api/launch/x2");
  });

  it("shows the brief copy, prices from cents, stock, and the offer", async () => {
    stubFetch(launch);
    render(<X2LaunchPage />);
    expect(await screen.findByRole("heading", { name: X2_COPY.headline })).toBeTruthy();
    expect(screen.getByText("$999.00")).toBeTruthy();
    expect(screen.getByText("$1099.00")).toBeTruthy();
    expect(screen.getByText("300 in stock")).toBeTruthy();
    expect(screen.getByText(X2_COPY.soldOut)).toBeTruthy();
    expect(screen.getByText("Pair it with GOAT eSIM Unlimited for $65.00/mo.")).toBeTruthy();
    expect(screen.getByText(X2_COPY.offer)).toBeTruthy();
  });

  it("shows an error when the launch data is unavailable", async () => {
    stubFetch({ error: "nope" }, 500);
    render(<X2LaunchPage />);
    expect(await screen.findByRole("alert")).toBeTruthy();
  });
});
