# GOAT storefront redesign board

`goat-redesign-board.png` (1600 by 1200) is the source of truth for the redesign.
`goat-redesign-board.svg` is the same board as SVG. There is no Figma file. Agents read the image
and this description.

## Alt text

A design board titled "GOAT storefront redesign", subtitled "Product page and checkout. Board v1.
Values on this board are the source of truth for tokens." on a warm off-white background.

- **Left column:** the token panels. Ten color swatches with names and hex values, the type scale
  from Display 32/40 to Caption 12/16, spacing bars from 4 to 48 px, four radius samples, the
  three breakpoints, and the rules (contrast, focus ring, touch targets, prices from cents,
  one shadow).
- **Product page, desktop 1280:** a dark ink header with "GOAT" and links Phones, Plans, Support,
  and a yellow "Cart" pill. Below it, a phone image placeholder ("Product image, 4:5, alt text
  required") next to a green "5G + eSIM" badge, the title "GOAT X1", the line "Our flagship phone
  with all-day battery.", the price "$799.00", a STORAGE choice of 128 GB (selected, green border)
  or 256 GB, a PLAN select reading "GOAT Plus, $45.00 / month", a full width green "Add to cart"
  button and the line "In stock: 240 units. Ships in 2 days."
- **Checkout, desktop 1280:** "Checkout", "Step 2 of 3: details" with a progress bar, a Customer
  ID field with "cust-1001", an Email field with "sam@example" and a red border, the red error
  "Enter an email like name@example.com" below it, a checked "Use autopay" checkbox and a green
  "Place order" button. Note: "Labels above fields. Errors below the field, linked with
  aria-describedby." To the right, an "Order summary" panel: GOAT X1 128GB x 1 $799.00, Subtotal
  $799.00, Tax (8%) $63.92, Total today $862.92, GOAT Plus $45.00 / mo. Note: "Sticky on desktop.
  Below the form on mobile."
- **Product page, mobile 375:** a dark header with "GOAT" and a menu icon, the phone image,
  "GOAT X1", "$799.00", the 128 GB and 256 GB choice, a "GOAT Plus" plan select, and a green "Add
  to cart" button in a sticky action bar.
- **Components:** two ProductCards, "GOAT Fold $1,599.00, 512 GB. 5G. eSIM" and an out of stock
  "GOAT Lite $349.00, Not available" with a dark "Out of stock" badge and muted text. Button
  states: Default, Hover (darker green), Focus (blue ring with a gap), Disabled (grey) and
  Secondary (green outline). A StorageSelector radio group with the note "Arrow keys move
  selection. Selected has a 2 px brand border." A loading skeleton, and the red error "Error:
  Could not load phones. Try again."

## Tokens

### Color

| Token | Value | Use |
|---|---|---|
| `brand` | `#1F6F4A` | Primary buttons, selected states, links |
| `brand-strong` | `#155238` | Hover and pressed primary buttons |
| `accent` | `#F2B84B` | Badges and highlights. Fills only, never text on white (1.8:1). |
| `ink` | `#0F172A` | Body text and headings |
| `muted` | `#5B6474` | Secondary text, hints |
| `border` | `#D9DDE3` | Card and input borders |
| `canvas` | `#F5F3EE` | Page background |
| `surface` | `#FFFFFF` | Cards, inputs, panels |
| `danger` | `#B42318` | Errors and out of stock |
| `focus` | `#2563EB` | Focus ring |

### Type

Font: Inter, falling back to `system-ui, sans-serif`.

| Token | Size / line height | Weight |
|---|---|---|
| `display` | 32 / 40 | 700 |
| `heading` | 24 / 32 | 600 |
| `title` | 18 / 28 | 600 |
| `body` | 16 / 24 | 400 |
| `small` | 14 / 20 | 400 |
| `caption` | 12 / 16 | 400 |

### Spacing, radius, shadow

| Token | Value |
|---|---|
| `space-1` to `space-7` | 4, 8, 12, 16, 24, 32, 48 px |
| `radius-sm`, `radius-md`, `radius-lg`, `radius-pill` | 6, 12, 20, 999 px |
| `shadow` | One shadow only: `0 1px 3px rgb(15 23 42 / 12%)` |

### Breakpoints

| Name | Width | Layout |
|---|---|---|
| Mobile | below 640px | 1 column, sticky action bar, summary below the form |
| Tablet | 640px to 1023px | 2 columns |
| Desktop | 1024px and up | Content max width 1200px, sticky order summary |

## Rules

- Text contrast at least 4.5:1 (WCAG 2.2 AA).
- Focus ring: 2px solid `focus` with a 2px offset, on every interactive element.
- Touch targets at least 44 by 44 px.
- Prices are formatted from integer cents. Never compute money in floating point dollars.
- One shadow, listed above.

## Components and states

| Component | Shows | States |
|---|---|---|
| `Header` | GOAT wordmark, Phones, Plans, Support, Cart pill. Menu icon on mobile. | |
| `ProductPage` | Image with alt text, 5G and eSIM badge, name, tagline, price, `StorageSelector`, plan select, Add to cart, stock line | Loading, error, out of stock |
| `ProductCard` | Image, name, price, features | In stock, out of stock (dark "Out of stock" badge, muted text, "Not available") |
| `StorageSelector` | One radio per storage size of a phone | Selected, focus. Arrow keys move the selection. |
| `Button` | Primary and secondary | Default, hover, focus, disabled |
| `CheckoutForm` | "Step 2 of 3: details" with progress, Customer ID, Email, Use autopay, Place order | Field error below the field, linked with `aria-describedby`; submitting |
| `OrderSummary` | Line item, Subtotal, Tax (8%), Total today, plan per month | Sticky on desktop, below the form on mobile |
| Mobile action bar | Price and Add to cart | Sticky at the bottom below 640px |
| Loading and error | Skeleton bars while loading; "Error: Could not load phones. Try again." | Error is announced as an alert and offers a retry |

## Example values from the board

| Item | Cents | Shown |
|---|---|---|
| GOAT X1, 128 GB | 79900 | $799.00 |
| Tax at 8 percent, rounded | 6392 | $63.92 |
| Total | 86292 | $862.92 |
| GOAT Plus plan | 4500 per month | $45.00/mo |
