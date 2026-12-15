---
title: "Orders page is slow and cancellation sometimes needs two clicks"
labels: [incident]
---

Support reports that the orders page is slow at busy times. Some staff double-clicked Cancel after
not seeing an immediate response. The second request returned a conflict. The sanitized log is in
`docs/incidents/stock-drift/request-log-2026-12-08_11.ndjson`. Determine what this evidence does and
does not establish before attributing the stock discrepancy to retries or latency.
