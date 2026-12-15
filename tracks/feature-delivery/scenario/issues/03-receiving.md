---
title: "Purchasing: receive stock against a purchase order"
labels: [purchasing, needs-decision]
---

Implement receiving only after the human decision in `docs/decisions/receiving-policy.md` is
approved. Route stock movements through the Inventory service. Inventory owns any schema migration
to reference purchase orders from its adjustment ledger. Add transaction, retry, and ledger tests.
