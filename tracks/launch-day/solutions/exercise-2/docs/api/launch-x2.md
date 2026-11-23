# API contract: GOAT X2 launch

Shared contract between the billing and storefront sessions. Agree on this before either side
builds. Money fields are whole cents and end in `Cents`.

## GET /api/launch/x2

Everything the storefront launch page needs, in one call.

Response `200`:

```json
{
  "name": "GOAT X2",
  "phones": [
    { "sku": "GOAT-X2-128", "name": "GOAT X2", "storageGb": 128, "priceCents": 99900, "inStock": 300 },
    { "sku": "GOAT-X2-256", "name": "GOAT X2", "storageGb": 256, "priceCents": 109900, "inStock": 150 }
  ],
  "plan": {
    "id": "goat-esim-unlimited",
    "name": "GOAT eSIM Unlimited",
    "monthlyCents": 6500,
    "dataGb": "unlimited",
    "requires5g": true,
    "requiresEsim": true
  },
  "offer": { "planId": "goat-esim-unlimited", "firstMonthCreditCents": 6500 }
}
```

`inStock` is the total across all warehouses. `0` means sold out. The storefront owns the launch
copy; this endpoint returns data only.

## GET /api/orders/:id/invoice (changed)

The first invoice gains one field, `launchCreditCents`.

```json
{
  "orderId": "GOAT-1000",
  "customerId": "c-1",
  "deviceChargeCents": 107892,
  "firstMonthPlanCents": 6500,
  "launchCreditCents": 6500,
  "amountDueCents": 107892,
  "amountDueDisplay": "$1078.92"
}
```

| Field | Rule |
|---|---|
| `launchCreditCents` | Equals `firstMonthPlanCents` when the order includes a GOAT X2 and uses `goat-esim-unlimited`. Otherwise `0`. |
| `amountDueCents` | `deviceChargeCents + firstMonthPlanCents - launchCreditCents` |

Errors are unchanged: `404` for an unknown order.

## GET /api/plans (changed)

Every plan gains `requiresEsim` (boolean). `goat-esim-unlimited` is the only plan where it is
`true`.
