---
name: component-testing
description: How to test GOAT storefront React components with Vitest and Testing Library, and pages with Playwright (behavior, keyboard, accessibility and visual regression). Use whenever an agent writes or reviews tests for web/.
---
# Component testing for GOAT

## Where tests go

| Kind | Location | Runner |
|---|---|---|
| Component and interaction | `web/src/**/*.test.tsx`, next to the component | `npm test` (Vitest, jsdom, Testing Library) |
| Browser flows | `e2e/*.spec.ts` | `npm run test:e2e` (Playwright) |
| Visual regression | `e2e/visual.spec.ts` with `toHaveScreenshot` | `npm run test:e2e` |
| Keyboard and accessibility | `e2e/a11y.spec.ts` (focus, arrow keys, target size, landmarks) | `npm run test:e2e` |

Do not add React tests under `tests/`. That folder is for the API.

## Rules

1. Query the way a person finds things: `getByRole` with a name, then `getByLabelText`. Use
   `getByTestId` only when nothing else works.
2. Use `userEvent` for clicks and typing, including keyboard (`{ArrowRight}`, `{Tab}`).
3. Test behavior, not markup. Assert what a person sees or what the component sends.
4. Money: test data uses integer cents from the API (79900), and assertions use the formatted
   string ("$799.00"). Include a case with quantity 2 (subtotal 159800, tax 12784, total
   172584), so a test cannot pass by copying the board's numbers.
5. Every component with an error or disabled state has a test for it.
6. Mock `fetch` or the `api.ts` functions in component tests. Playwright tests use the real API.

## Visual regression

- Baselines are screenshots stored under `e2e/__screenshots__/`, one folder per viewport project
  (mobile 375, tablet 768, desktop 1280), with the platform in the file name (`-linux.png`).
- A visual test with no approved baseline is skipped, not failed, so CI stays green until the
  first approval.
- They differ by operating system. Create and update them only in Linux (Codespace, dev
  container or CI).
- Never run `--update-snapshots` without a person approving the visual change first. A changed
  screenshot is a design decision.
- Mask or freeze anything that changes between runs (stock counts, dates, animations).

## Example

```tsx
it("moves the selection with arrow keys", async () => {
  const user = userEvent.setup();
  render(<StorageSelector name="storage" options={options} value="GOAT-X1-128" onChange={onChange} />);
  await user.click(screen.getByRole("radio", { name: "128 GB" }));
  await user.keyboard("{ArrowRight}");
  expect(onChange).toHaveBeenLastCalledWith("GOAT-X1-256");
});
```
