import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProductCard } from "./ProductCard";
import { lite, x1128, x1256 } from "./test-data";

describe("ProductCard", () => {
  it("shows one card per phone with its lowest price and sizes", () => {
    render(<ProductCard product={{ name: "GOAT X1", options: [x1128, x1256] }} onSelect={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "GOAT X1" })).toBeInTheDocument();
    expect(screen.getByText("From $799.00")).toBeInTheDocument();
    expect(screen.getByText("128 GB, 256 GB. 5G. eSIM")).toBeInTheDocument();
  });

  it("marks a phone with no stock as out of stock", () => {
    render(<ProductCard product={{ name: "GOAT Lite", options: [lite] }} onSelect={vi.fn()} />);
    expect(screen.getByText("Out of stock")).toBeInTheDocument();
    expect(screen.getByText("Not available")).toBeInTheDocument();
    expect(screen.getByText("$349.00")).toBeInTheDocument();
  });

  it("selects the phone by name", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<ProductCard product={{ name: "GOAT X1", options: [x1128] }} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: "View GOAT X1" }));
    expect(onSelect).toHaveBeenCalledWith("GOAT X1");
  });
});
