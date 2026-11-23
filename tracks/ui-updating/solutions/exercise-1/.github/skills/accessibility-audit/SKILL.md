---
name: accessibility-audit
description: A WCAG 2.2 AA audit checklist and report format for the GOAT React storefront (semantic HTML, keyboard, focus, ARIA, forms, contrast, touch targets, motion). Use whenever an agent reviews or tests accessibility in web/.
---
# Accessibility audit (WCAG 2.2 AA)

Automated tools find about a third of issues. Use them, then check the rest by reading code and
using the keyboard.

## Checklist

Work through it in order. Record a result for every row, including "pass".

| Area | Check | WCAG 2.2 |
|---|---|---|
| Structure | One `h1`; headings in order; landmarks `header`, `main`, `nav` | 1.3.1, 2.4.6 |
| Semantics | Buttons are `button`, links are `a`; no click handlers on `div` | 4.1.2 |
| Images | Product images have alt text naming the phone; decorative images use `alt=""` | 1.1.1 |
| Forms | Every input has a visible `label`; groups use `fieldset` and `legend` | 1.3.1, 3.3.2 |
| Errors | Error text is below the field, linked with `aria-describedby`, field has `aria-invalid="true"`, and the error is announced | 3.3.1, 3.3.3 |
| Radio groups | StorageSelector is a `fieldset` with a `legend` and native radios (or `role="radiogroup"`); arrow keys move the selection; one tab stop | 2.1.1, 4.1.2 |
| Keyboard | Everything works with Tab, Shift+Tab, Enter, Space and arrows; no keyboard trap | 2.1.1, 2.1.2 |
| Focus | 2px focus ring with 2px offset, visible on every control, not hidden by sticky bars | 2.4.7, 2.4.11 |
| Contrast | Text at least 4.5:1; UI component borders at least 3:1 | 1.4.3, 1.4.11 |
| Targets | Controls at least 44 by 44 px (board rule; WCAG minimum is 24) | 2.5.8 |
| Status | Loading, order placed and errors use `role="status"` or `role="alert"` | 4.1.3 |
| Reflow | Usable at 320px wide and at 200 percent zoom | 1.4.10, 1.4.4 |
| Motion | Respects `prefers-reduced-motion` | 2.3.3 |

## Tools

- Read code in `web/src/components` first.
- If `e2e/a11y.spec.ts` exists, run `npx playwright test e2e/a11y.spec.ts` and include the
  failures. If the team has added an automated scanner such as `@axe-core/playwright`, include
  its violations with their rule IDs.
- For contrast, compute the ratio from the token hex values in `design/README.md`.

## Report format

```markdown
### Accessibility audit: <scope>

| Severity | WCAG | Where | Finding | Fix |
|---|---|---|---|---|
| blocker / serious / moderate | 3.3.1 | CheckoutForm.tsx:42 | ... | ... |

**Checked and passing:** list.

**Not checked:** list, and why.
```

Severity: blocker means a person cannot complete checkout. Serious means a task is much harder.
Moderate means a task is harder.
