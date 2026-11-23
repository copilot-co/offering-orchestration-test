---
name: responsive-design
description: GOAT storefront breakpoints and responsive layout rules (mobile first, 1 column below 640px, 2 columns to 1023px, desktop max 1200px, sticky summary and action bar). Use whenever an agent builds or reviews layout in web/.
---
# Responsive design for GOAT

## Breakpoints

| Name | Media query | Layout |
|---|---|---|
| Mobile | default (below 640px) | 1 column. Sticky action bar with price and Add to cart. Order summary below the checkout form. |
| Tablet | `@media (min-width: 640px)` | 2 columns for product cards. Product image beside details. |
| Desktop | `@media (min-width: 1024px)` | Content centered, max width `var(--content-max)`. Order summary sticky beside the form. |

Write mobile styles first and add `min-width` queries. Do not use `max-width` queries.

## Rules

1. Use CSS grid or flexbox with `gap` from spacing tokens. No fixed pixel widths on containers.
2. Images keep their aspect ratio (`aspect-ratio: 4 / 5` on the product image) and have alt text.
3. The sticky action bar uses `position: sticky; bottom: 0` and appears only below 640px. It must
   not cover the last form field or the footer: add bottom padding to `main` equal to its height.
4. The sticky order summary uses `position: sticky; top: var(--space-5)` only at desktop width.
5. Touch targets stay at least 44 by 44 px at every width.
6. Text never overflows at 320px wide. Long names wrap.
7. Source order matches visual order, so keyboard and screen reader order match what people see.

## How to check

- Playwright projects at 375, 768 and 1280 wide (`playwright.config.ts`).
- In a browser, resize through 320, 639, 640, 1023, 1024 and 1440 px and look for overlap,
  horizontal scrolling and hidden focus rings.
- Report each issue with the width, the component and a screenshot path.
