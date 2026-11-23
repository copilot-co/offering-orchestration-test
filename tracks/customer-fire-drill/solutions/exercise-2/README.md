# Exercise 2 reference files

| File | Part |
|---|---|
| `tests/billing.test.ts` | 2A billing tests for behavior that is already correct |
| `src/support/tickets.ts`, `src/app.ts`, `tests/support.test.ts`, `docs/api/tickets.md` | 2A ticket category filter |
| `src/support/redact.ts`, `tests/redact.test.ts` | 2A redaction helper |

The 2B work (the reproduce test, the billing fix, and the credits) is not here. It stays on an
open pull request until Exercise 5, where it ships under plan approval. The reference version is
in [`scenario/fix`](../../scenario/fix). That keeps `main` green after every catch-up step.
