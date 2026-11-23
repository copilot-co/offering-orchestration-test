import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CheckoutForm } from "./CheckoutForm";

const cart = { sku: "GOAT-X1-128", planId: "goat-plus", quantity: 1 };

describe("CheckoutForm", () => {
  it("submits the customer and the cart", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<CheckoutForm cart={cart} submitting={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Customer ID"), "cust-1001");
    await user.type(screen.getByLabelText("Email"), "sam@example.com");
    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(onSubmit).toHaveBeenCalledWith({ customerId: "cust-1001", sku: "GOAT-X1-128", planId: "goat-plus", quantity: 1 });
  });

  it("links the email error to the field and does not submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<CheckoutForm cart={cart} submitting={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Customer ID"), "cust-1001");
    await user.type(screen.getByLabelText("Email"), "sam@example");
    await user.click(screen.getByRole("button", { name: "Place order" }));

    const email = screen.getByLabelText("Email");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Enter an email like name@example.com");
    expect(screen.getByRole("alert")).toHaveTextContent("Check the highlighted fields.");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("disables the button while an order is being placed", () => {
    render(<CheckoutForm cart={cart} submitting onSubmit={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Placing order..." })).toBeDisabled();
  });
});
