# Support tickets API

## GET /api/tickets

Lists support tickets.

| Query | Type | Notes |
|---|---|---|
| `category` | `billing`, `device`, `network`, or `order` | Optional. Returns only tickets in that category. |

- `200`: an array of tickets (`id`, `customerId`, `category`, `subject`, `priority`, `status`).
- `400`: `{ "error": "Unknown category <value>" }` for any other `category`.

Example: `GET /api/tickets?category=billing`.

## Redaction

`src/support/redact.ts` removes personal data from exported tickets before an agent or a report
uses them. `redactTicket()` drops `name`, `email`, `phone`, and `cardLast4`, and redacts emails,
phone numbers, card digits, and the customer's name from the subject and body.
