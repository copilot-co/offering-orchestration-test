---
name: design-system
description: The GOAT storefront design tokens (color, type, spacing, radius, shadow) and the rules for using them in React and CSS. Use whenever an agent writes, reviews or compares styles in web/.
---
# GOAT design system

All values come from the redesign board (`design/goat-redesign-board.png`, written out in
`design/README.md`). Code uses them as CSS custom properties defined once in
`web/src/styles/tokens.css`.

## Tokens

| Group | Custom properties |
|---|---|
| Color | `--color-brand` #1F6F4A, `--color-brand-strong` #155238, `--color-accent` #F2B84B, `--color-ink` #0F172A, `--color-muted` #5B6474, `--color-border` #D9DDE3, `--color-canvas` #F5F3EE, `--color-surface` #FFFFFF, `--color-danger` #B42318, `--color-focus` #2563EB |
| Font | `--font-sans`: Inter, system-ui, sans-serif |
| Type (size / line height, weight) | `--text-display` 32/40 700, `--text-heading` 24/32 600, `--text-title` 18/28 600, `--text-body` 16/24, `--text-small` 14/20, `--text-caption` 12/16 |
| Spacing | `--space-1` 4px, `--space-2` 8px, `--space-3` 12px, `--space-4` 16px, `--space-5` 24px, `--space-6` 32px, `--space-7` 48px |
| Radius | `--radius-sm` 6px, `--radius-md` 12px, `--radius-lg` 20px, `--radius-pill` 999px |
| Shadow | `--shadow` 0 1px 3px rgb(15 23 42 / 12%). The only shadow. |
| Layout | `--content-max` 1200px, `--target-min` 44px |

## Rules

1. Components never contain raw hex, rgb or pixel spacing values. Use a token. The only file
   with raw values is `tokens.css`.
2. A value on the board with no token is a finding. Ask for a token; do not add a one-off.
3. Text color pairs must reach 4.5:1. Allowed text pairs: ink, muted or danger on canvas or
   surface; surface on brand or brand-strong; ink on accent. `accent` is never text on white.
4. Interactive elements get `outline: 2px solid var(--color-focus); outline-offset: 2px` on
   `:focus-visible`, and a minimum size of `var(--target-min)`.
5. Primary buttons: brand fill, surface text, hover brand-strong, disabled border fill with muted
   text. Secondary buttons: surface fill, brand border and text.
6. Money is integer cents formatted with `formatCents`. Never style or compute prices in
   floating point dollars.

## Review checklist

- `grep -rnE '#[0-9a-fA-F]{3,8}\b' web/src --include=*.css --include=*.tsx` finds hex values only
  in `tokens.css`.
- Every `font-size` uses a type token.
- Every `margin`, `padding` and `gap` uses a spacing token or 0.
