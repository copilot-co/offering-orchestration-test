import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./App";
import { basic, lite, plus, unlimited, x1128, x1256 } from "./test-data";

const phones = [x1128, x1256, { ...lite, inStock: 3 }];
const plans = [basic, plus, unlimited];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function mockApi(orderResponse: Response) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url === "/api/phones") return jsonResponse(phones);
    if (url === "/api/plans") return jsonResponse(plans);
    if (url === "/api/orders") return orderResponse;
    throw new Error(`Unexpected request ${url}`);
  });
}

describe("App", () => {
  it("chooses storage and plan, adds to cart, then places an order", async () => {
    const fetchMock = mockApi(jsonResponse({ id: "GOAT-1000", totalCents: 97092 }, 201));
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole("heading", { level: 2, name: "GOAT X1" })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "256 GB" }));
    expect(screen.getByText("$899.00")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Plan"), "goat-plus");
    await user.click(screen.getByRole("button", { name: "Add to cart" }));

    expect(screen.getByRole("complementary", { name: "Order summary" })).toHaveTextContent("Total today$970.92");
    await user.type(screen.getByLabelText("Customer ID"), "cust-1001");
    await user.type(screen.getByLabelText("Email"), "sam@example.com");
    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(await screen.findByText("Order GOAT-1000 placed. Total $970.92.")).toBeInTheDocument();
    const [, init] = fetchMock.mock.calls.find(([url]) => url === "/api/orders")!;
    expect(JSON.parse(String(init?.body))).toEqual({
      customerId: "cust-1001",
      planId: "goat-plus",
      items: [{ sku: "GOAT-X1-256", quantity: 1 }],
    });
  });

  it("offers only plans the selected phone supports", async () => {
    mockApi(jsonResponse({}, 201));
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole("button", { name: "View GOAT Lite" }));
    const options = screen.getAllByRole("option").map((option) => option.textContent);
    expect(options).toEqual(["GOAT Basic, $25.00 / month", "GOAT Plus, $45.00 / month"]);
  });

  it("shows an error with a retry when the store cannot load", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => jsonResponse({ error: "Service unavailable" }, 503));
    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Error: Could not load phones. Service unavailable");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});
