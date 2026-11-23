import { existsSync } from "node:fs";
import { expect, test, type TestInfo } from "@playwright/test";

// Visual regression against approved baselines. Stock counts change as orders are placed, so
// they are masked. A test is skipped until a person has approved and committed its baseline,
// so CI stays green before the first approval and enforces the baseline after it.

function skipWithoutBaseline(testInfo: TestInfo, name: string) {
  const baseline = testInfo.snapshotPath(name, { kind: "screenshot" });
  const updating = ["all", "changed"].includes(testInfo.config.updateSnapshots);
  test.skip(
    !existsSync(baseline) && !updating,
    `No approved baseline yet: ${name}. Create it only after a person approves the screenshots.`,
  );
}

test("product page matches the approved baseline", async ({ page }, testInfo) => {
  skipWithoutBaseline(testInfo, "product-page.png");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2, name: "GOAT X1" })).toBeVisible();
  await expect(page).toHaveScreenshot("product-page.png", {
    fullPage: true,
    mask: [page.getByText(/^In stock: \d+ units\.$/)],
  });
});

test("checkout matches the approved baseline", async ({ page }, testInfo) => {
  skipWithoutBaseline(testInfo, "checkout.png");
  await page.goto("/");
  await page.getByRole("button", { name: "Add to cart" }).click();
  const checkout = page.locator("#checkout");
  await expect(checkout.getByRole("complementary", { name: "Order summary" })).toBeVisible();
  await expect(checkout).toHaveScreenshot("checkout.png");
});
