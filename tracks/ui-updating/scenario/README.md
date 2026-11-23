# Scenario: the storefront redesign

This folder powers the storyline for the UI updating track.

| Folder | Purpose |
|---|---|
| `design/` | The redesign board. `node scripts/goat.mjs setup ui-updating` copies it to `design/` in your goat-app copy and commits it to `main`. |

There is no pull request to break and no reference fix. The work is to bring the storefront in
line with the board, and every exercise moves it closer.

## What learners start with

- The React storefront in `web/`: a header, a grid of `PhoneCard`s (one per SKU), and a
  `CheckoutForm` with Phone, Plan and Quantity selects.
- Plain CSS in `web/src/styles.css`, with colors and spacing written inline as hex and pixel values.
- No design tokens, no storage selector, no order summary, no Playwright visual or accessibility
  tests.

## Facts for facilitators (do not share before Exercise 1)

Good comparisons in Exercise 1 should find most of these:

- **Tokens:** colors in `styles.css` are hard-coded and do not match the board (brand `#1F6F4A`,
  canvas `#F5F3EE`). There is no type scale or spacing scale.
- **Structure:** the board groups SKUs by phone with a `StorageSelector` (128 GB, 256 GB). Today
  each SKU is its own card, so the GOAT X1 appears twice.
- **Checkout:** the board shows step 2 of 3, Customer ID, Email, a "Use autopay" checkbox and a
  sticky order summary. Today checkout has no email field, no summary and no tax line.
- **Pricing trap:** the summary must compute tax from cents: subtotal 79900, tax 6392 (8 percent,
  rounded), total 86292. An agent that formats `799 * 1.08` in floating point gets the right
  string by luck for this phone and wrong results for others. Ask for integer cents.
- **Accessibility:** the email error must be linked with `aria-describedby` and announced; the
  storage choice must be a radio group that works with arrow keys; touch targets at least 44px;
  focus ring 2px with a 2px offset; text contrast at least 4.5:1. `muted #5B6474` on `canvas
  #F5F3EE` passes (about 5.4:1). `accent #F2B84B` text on white fails, so accent is for fills only.
- **Mobile:** below 640px the board has one column and a sticky action bar with price and Add to
  cart. The order summary moves below the form.
- **Out of scope for the API:** email and autopay are UI-only. The order API takes `customerId`,
  `planId` and `items` (`sku`, `quantity`), and the storefront sends a fixed `web-customer` ID today. A careful agent says so instead of changing the API.

## Visual baselines

Playwright screenshots differ between operating systems. Generate and update baselines only in
Linux (a Codespace, the dev container, or CI), and only after a person approves the change. The
reference solutions do not include baseline images. Until a baseline is committed, `e2e/visual.spec.ts`
skips its tests, so CI stays green. After approval, `npx playwright test e2e/visual.spec.ts
--update-snapshots` in Linux creates `*-linux.png` files, and CI compares against them from then on.
On macOS the visual tests stay skipped, because the baselines carry the platform in their name.
