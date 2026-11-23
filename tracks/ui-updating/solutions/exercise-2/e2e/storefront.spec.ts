import { expect, test } from "@playwright/test";

test("chooses a phone, storage, and plan, then places an order", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("GOAT Store");
  await expect(page.getByRole("heading", { level: 2, name: "GOAT X1" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "GOAT Fold" })).toBeVisible();

  await page.getByRole("button", { name: "View GOAT Lite" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "GOAT Lite" })).toBeVisible();
  await page.getByLabel("Plan", { exact: true }).selectOption("goat-basic");
  await page.getByRole("button", { name: "Add to cart" }).click();

  const summary = page.getByRole("complementary", { name: "Order summary" });
  await expect(summary).toContainText("Total today$376.92");

  await page.getByLabel("Customer ID").fill("cust-1001");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Place order" }).click();

  await expect(page.getByRole("status").filter({ hasText: "Order" })).toHaveText(
    /^Order GOAT-\d+ placed\. Total \$376\.92\.$/,
  );
});

test("shows the email error next to the field", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByLabel("Customer ID").fill("cust-1001");
  await page.getByLabel("Email").fill("sam@example");
  await page.getByRole("button", { name: "Place order" }).click();

  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription("Enter an email like name@example.com");
});
