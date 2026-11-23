import { render, screen } from "@testing-library/react";
import { orderTotals } from "../pricing";
import { OrderSummary } from "./OrderSummary";
import { lite, plus, x1128 } from "./test-data";

describe("orderTotals", () => {
  it("matches the redesign board for one GOAT X1 128 GB", () => {
    expect(orderTotals(79900, 1)).toEqual({ subtotalCents: 79900, taxCents: 6392, totalCents: 86292 });
  });

  it("multiplies by quantity before adding tax", () => {
    expect(orderTotals(79900, 2)).toEqual({ subtotalCents: 159800, taxCents: 12784, totalCents: 172584 });
  });

  it("rounds tax to the nearest cent", () => {
    expect(orderTotals(1999, 1).taxCents).toBe(160);
  });
});

describe("OrderSummary", () => {
  it("shows the board's totals for one GOAT X1 on GOAT Plus", () => {
    render(<OrderSummary phone={x1128} plan={plus} quantity={1} />);
    expect(screen.getByRole("complementary", { name: "Order summary" })).toBeInTheDocument();
    expect(screen.getByText("GOAT X1 128GB x 1")).toBeInTheDocument();
    expect(screen.getByText("$63.92")).toBeInTheDocument();
    expect(screen.getByText("$862.92")).toBeInTheDocument();
    expect(screen.getByText("$45.00 / mo")).toBeInTheDocument();
  });

  it("computes totals for other phones instead of copying the board", () => {
    render(<OrderSummary phone={lite} plan={plus} quantity={2} />);
    expect(screen.getAllByText("$698.00")).toHaveLength(2);
    expect(screen.getByText("$55.84")).toBeInTheDocument();
    expect(screen.getByText("$753.84")).toBeInTheDocument();
  });
});
