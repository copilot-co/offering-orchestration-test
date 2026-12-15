# Scenario: the storefront redesign

This folder powers the storyline for the UI updating track.

| Folder | Purpose |
|---|---|
| `design/` | The redesign board. `node scripts/training.mjs setup ui-updating` copies it to `design/` in your goat-app copy and commits it to `main`. |

There is no pull request to break. The work is to bring the storefront in
line with the board, and every exercise moves it closer.

## What learners start with

- The React storefront in `web/`: a header, a grid of `PhoneCard`s (one per SKU), and a
  `CheckoutForm` with Phone, Plan and Quantity selects.
- Plain CSS in `web/src/styles.css`, with colors and spacing written inline as hex and pixel values.
- No design tokens, no storage selector, no order summary, no Playwright visual or accessibility
  tests.

## Visual baselines

Playwright screenshots differ between operating systems. Generate and update baselines only in
Linux (a Codespace, the dev container, or CI), and only after a person approves the change.
Create and review visual baselines as part of your own implementation.
