---
title: X2 launch: billing launch offer
labels: [launch]
---
Part of **Launch GOAT X2**.

When an order includes a GOAT X2 and uses GOAT eSIM Unlimited, the first invoice credits the first
month of the plan. Add a `launchCreditCents` field to the invoice. The device charge still
includes sales tax.

Needs the API contract in `docs/api/launch-x2.md` first.

Acceptance: AC4 and AC5 in the brief. Add tests that build orders with `checkout()`.
