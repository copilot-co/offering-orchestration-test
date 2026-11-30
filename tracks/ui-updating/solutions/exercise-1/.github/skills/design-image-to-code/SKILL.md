---
name: design-image-to-code
description: Turns a static design image (a PNG or SVG design board, a screenshot or a mockup) into a component inventory, token list and build plan for React code, and holds the GOAT tokens and breakpoints. Use whenever an agent works from a design image instead of a design tool file, for example design/goat-redesign-board.png, or writes or reviews styles and layout in web/.
---
# Design image to code

GOAT's designs arrive as an image, not as a design tool file. An image has no layers or exported
values, so the agent has to read it carefully and write down what it sees before anyone writes
code. This skill is the procedure, plus the tokens and breakpoints the code must use.

## Inputs

| Input | Where |
|---|---|
| The board | `design/goat-redesign-board.png`. Open the image and look at it. |
| Exact values | `design/README.md` (tokens, components, states) and `design/goat-redesign-board.svg` (text and hex values can be searched) |
| Current code | `web/src/components`, `web/src/styles.css`, `web/src/styles/tokens.css` if it exists |

If the image and the written values disagree, the written values win for numbers and the image
wins for layout. Report every disagreement.

## Procedure

1. **Regions.** List each frame on the board with its label and viewport width, for example
   "Product page, desktop 1280" and "Product page, mobile 375".
2. **Components.** For each region, list the components from the outside in. Give each a
   PascalCase name, its props, and the data it needs from the API. Reuse a component when two
   regions show the same thing at different widths.
3. **States.** For each component, list every state the board shows (default, hover, focus,
   disabled, selected, error, loading, out of stock) and every state it implies but does not
   show. Mark the implied ones "not on the board".
4. **Tokens.** Map every color, font size, spacing, radius and shadow to a token name from
   [Tokens](#tokens). A value with no token is a finding, not a new token.
5. **Layout.** For each breakpoint in [Breakpoints](#breakpoints), describe columns, order and
   what is sticky.
6. **Content.** Copy visible text exactly, including prices. Check that each price matches the
   API data in integer cents (79900 shows as $799.00).
7. **Gaps.** List what the board needs that the code or API does not have, such as fields the
   API does not accept.

## Output format

```markdown
### Design read: <board name>

**Regions:** one line each, with viewport width.

| Component | Props | States on the board | States not on the board |
|---|---|---|---|

| Value on the board | Token | Used for |
|---|---|---|

**Layout:** mobile, tablet, desktop.

**Differences from the current code:** board region, file:line, what changes. Ordered by visual
impact.

**Gaps and questions:** what a person must decide.
```

## Tokens

Code uses these as CSS custom properties defined once in `web/src/styles/tokens.css`.

| Group | Custom properties |
|---|---|
| Color | `--color-brand` #1F6F4A, `--color-brand-strong` #155238, `--color-accent` #F2B84B, `--color-ink` #0F172A, `--color-muted` #5B6474, `--color-border` #D9DDE3, `--color-canvas` #F5F3EE, `--color-surface` #FFFFFF, `--color-danger` #B42318, `--color-focus` #2563EB |
| Font | `--font-sans`: Inter, system-ui, sans-serif |
| Type (size / line height, weight) | `--text-display` 32/40 700, `--text-heading` 24/32 600, `--text-title` 18/28 600, `--text-body` 16/24, `--text-small` 14/20, `--text-caption` 12/16 |
| Spacing | `--space-1` 4px, `--space-2` 8px, `--space-3` 12px, `--space-4` 16px, `--space-5` 24px, `--space-6` 32px, `--space-7` 48px |
| Radius | `--radius-sm` 6px, `--radius-md` 12px, `--radius-lg` 20px, `--radius-pill` 999px |
| Shadow | `--shadow` 0 1px 3px rgb(15 23 42 / 12%). The only shadow. |
| Layout | `--content-max` 1200px, `--target-min` 44px |

Rules:

1. Components never contain raw hex, rgb or pixel spacing values. The only file with raw values
   is `tokens.css`.
2. Text color pairs must reach 4.5:1. Allowed text pairs: ink, muted or danger on canvas or
   surface; surface on brand or brand-strong; ink on accent. `accent` is never text on white.
3. Interactive elements get `outline: 2px solid var(--color-focus); outline-offset: 2px` on
   `:focus-visible`, and a minimum size of `var(--target-min)`.
4. Money is integer cents formatted with `formatCents`. Never compute prices in floating point
   dollars.

## Breakpoints

| Name | Media query | Layout |
|---|---|---|
| Mobile | default (below 640px) | 1 column. Sticky action bar with price and Add to cart. Order summary below the checkout form. |
| Tablet | `@media (min-width: 640px)` | 2 columns for product cards. Product image beside details. |
| Desktop | `@media (min-width: 1024px)` | Content centered, max width `var(--content-max)`. Order summary sticky beside the form. |

Write mobile styles first and add `min-width` queries. Source order matches visual order. Check
at 375, 768 and 1280 px wide.

## Boundaries

- Describe, do not invent. If the board does not show it, say so.
- Do not resample or edit the image.
- Do not write component code in this step. Hand the design read to `frontend-developer`.
