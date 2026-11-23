# Exercise 2 reference files

| File | Part |
|---|---|
| `src/catalog/phones.ts`, `tests/launch-catalog.test.ts` | 2A catalog task (AC1) |
| `src/inventory/inventory.ts`, `tests/launch-inventory.test.ts` | 2A inventory task (AC2) |
| `src/plans/plans.ts`, `tests/launch-plans.test.ts`, `tests/catalog.test.ts` | 2A plan task (AC3) |
| `tests/launch-checkout.test.ts` | 2A, added by the main session after the three tasks finish |
| `docs/api/launch-x2.md` | 2B step 1, the API contract (AC4) |
| `src/launch/x2.ts`, `src/billing/invoice.ts`, `src/app.ts`, `tests/launch-billing.test.ts`, `tests/launch-api.test.ts` | 2B step 2, billing and the launch route (AC5) |
| `web/src/launch.ts`, `web/src/components/X2LaunchPage.tsx`, `web/src/components/X2LaunchPage.test.tsx` | 2B step 3, the storefront launch page (AC6) |

AC7 (the purchase limit) is not here on purpose. The readiness check finds it, and you fix it in
Exercise 5.

## Storefront files

The `web/` files assume the React storefront layout: components in `web/src/components/`, and
Vitest with Testing Library for component tests. After catch-up, mount the page in
`web/src/components/App.tsx`:

```tsx
import { X2LaunchPage } from "./X2LaunchPage";
// inside the App markup, above the phone list:
<X2LaunchPage />
```

`npm run check` at the repository root does not include `web/` until the storefront lands, so
these files do not affect it.
