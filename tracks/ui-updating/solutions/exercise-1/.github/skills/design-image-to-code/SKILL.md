---
name: design-image-to-code
description: Turns a static design image (a PNG or SVG design board, a screenshot or a mockup) into a component inventory, token list and build plan for React code. Use whenever an agent works from a design image instead of a design tool file, for example design/goat-redesign-board.png.
---
# Design image to code

GOAT's designs arrive as an image, not as a design tool file. An image has no layers or exported
values, so the agent has to read it carefully and write down what it sees before anyone writes
code. This skill is the procedure.

## Inputs

| Input | Where |
|---|---|
| The board | `design/goat-redesign-board.png`. Open the image and look at it. |
| Exact values | `design/README.md` (tokens, components, states) and `design/goat-redesign-board.svg` (text and hex values can be searched) |
| Current code | `web/src/components`, `web/src/styles.css`, `web/src/styles/tokens.css` if it exists |

If the image and the written values disagree, the written values win for numbers and the image
wins for layout. Report every disagreement.

## Procedure

1. **Regions.** List each frame on the board with its label and viewport width, for example
   "Product page, desktop 1280" and "Product page, mobile 375".
2. **Components.** For each region, list the components from the outside in. Give each a
   PascalCase name, its props, and the data it needs from the API. Reuse a component when two
   regions show the same thing at different widths.
3. **States.** For each component, list every state the board shows (default, hover, focus,
   disabled, selected, error, loading, out of stock) and every state it implies but does not
   show. Mark the implied ones "not on the board".
4. **Tokens.** Map every color, font size, spacing, radius and shadow to a token name from the
   `design-system` skill. A value with no token is a finding, not a new token.
5. **Layout.** For each breakpoint, describe columns, order and what is sticky. Use the
   `responsive-design` skill.
6. **Content.** Copy visible text exactly, including prices. Check that each price matches the
   API data in integer cents (79900 shows as $799.00).
7. **Gaps.** List what the board needs that the code or API does not have, such as fields the
   API does not accept.

## Output format

```markdown
### Design read: <board name>

**Regions:** one line each, with viewport width.

| Component | Props | States on the board | States not on the board |
|---|---|---|---|

| Value on the board | Token | Used for |
|---|---|---|

**Layout:** mobile, tablet, desktop.

**Differences from the current code:** board region, file:line, what changes. Ordered by visual
impact.

**Gaps and questions:** what a person must decide.
```

## Boundaries

- Describe, do not invent. If the board does not show it, say so.
- Do not resample or edit the image.
- Do not write component code in this step. Hand the design read to `frontend-developer`.
