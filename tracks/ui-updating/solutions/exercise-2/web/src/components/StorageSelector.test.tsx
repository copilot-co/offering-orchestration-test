import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StorageSelector } from "./StorageSelector";
import { lite, x1128, x1256 } from "./test-data";

describe("StorageSelector", () => {
  it("is a labelled group of radios with the selected size checked", () => {
    render(<StorageSelector name="storage" options={[x1128, x1256]} value="GOAT-X1-256" onChange={vi.fn()} />);
    expect(screen.getByRole("group", { name: "Storage" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "256 GB" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "128 GB" })).not.toBeChecked();
  });

  it("moves the selection with arrow keys", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<StorageSelector name="storage" options={[x1128, x1256]} value="GOAT-X1-128" onChange={onChange} />);
    await user.click(screen.getByRole("radio", { name: "128 GB" }));
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith("GOAT-X1-256");
  });

  it("disables sizes that are out of stock", () => {
    render(<StorageSelector name="storage" options={[x1128, { ...lite, name: "GOAT X1" }]} value="GOAT-X1-128" onChange={vi.fn()} />);
    expect(screen.getByRole("radio", { name: "64 GB" })).toBeDisabled();
  });
});
