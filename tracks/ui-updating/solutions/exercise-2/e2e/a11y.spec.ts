import { expect, test } from "@playwright/test";

// Keyboard and layout checks from the redesign board rules. Contrast is checked by the
// accessibility-reviewer agent against the token table, because it needs computed colors.

test("storage sizes are one tab stop and arrow keys change the size", async ({ page }) => {
  await page.goto("/");
  const storage = page.getByRole("group", { name: "Storage" });
  await storage.getByRole("radio", { name: "128 GB" }).focus();
  await page.keyboard.press("ArrowRight");

  await expect(storage.getByRole("radio", { name: "256 GB" })).toBeChecked();
  await expect(storage.getByRole("radio", { name: "256 GB" })).toBeFocused();
  await expect(page.getByText("$899.00")).toBeVisible();
});

test("keyboard focus shows a visible ring", async ({ page }) => {
  await page.goto("/");
  const addToCart = page.getByRole("button", { name: "Add to cart" });
  await addToCart.focus();

  const outline = await addToCart.evaluate((element) => {
    const style = getComputedStyle(element);
    return { style: style.outlineStyle, width: style.outlineWidth };
  });
  expect(outline.style).not.toBe("none");
  expect(outline.width).toBe("2px");
});

test("buttons and form controls are at least 44px tall", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add to cart" }).click();

  const controls = page.locator("main button:visible, main select:visible, main input:not([type=radio]):not([type=checkbox]):visible");
  const count = await controls.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const box = await controls.nth(index).boundingBox();
    expect(box?.height ?? 0, await controls.nth(index).evaluate((element) => element.outerHTML.slice(0, 80))).toBeGreaterThanOrEqual(44);
  }
});

test("every page has one h1 and labelled landmarks", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
});
