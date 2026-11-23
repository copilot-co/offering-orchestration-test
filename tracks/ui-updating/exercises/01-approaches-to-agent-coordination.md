# Exercise 1: Approaches to agent coordination

> Deck section: **Approaches to agent coordination** (exercise slide: Agents, Single, Multi)

GOAT's design team handed over a redesign board for the storefront. It is one image,
`design/goat-redesign-board.png`, with no design tool file behind it. In this exercise you build a
small team of specialist agents, compare the current storefront with the board using one agent,
then compare it again with the team, and decide which approach worked better.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/tracks/ui-updating/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
> 
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

| Part | Slide text | You will |
|---|---|---|
| 1A Build Your Agent Team | Create and configure specialized agents. | Add a designer, a developer and an accessibility reviewer, five skills of your own, and two skills copied from open source. |
| 1B Run the single-agent approach | Ask Copilot to review the application across the three areas. | Ask one agent to cover visual design and tokens, layout and responsiveness, and accessibility. |
| 1C Run the multi-agent approach | Delegate the independent investigations to multiple agents. | Delegate the same three areas to the three agents in parallel. |

## Starting state

- You finished [Exercise 0: Setup](../../../shared/exercises/00-setup.md) with this track. `main`
  is green and has the board in `design/`.
- The storefront runs: `npm run build && npm start`, then open http://localhost:3000. Look at it
  next to `design/goat-redesign-board.png`.
- Optional: read `design/README.md`. It writes out the board's tokens and states, so you can check
  what agents tell you.

## 1A: Build Your Agent Team

Custom agents give a specialist a role, instructions and tools. Skills bundle a reusable process
that any agent can load. You will write five skills, copy two that other teams published, and
create three agents.

| File | Role |
|---|---|
| `.github/agents/ui-designer.agent.md` | Reads the board image: components, layout, spacing, typography, tokens. Does not write code. |
| `.github/agents/frontend-developer.agent.md` | Builds responsive React components in `web/` with the design tokens |
| `.github/agents/accessibility-reviewer.agent.md` | Reviews semantic HTML, keyboard use, ARIA and contrast against WCAG 2.2 AA |
| `.github/skills/design-image-to-code/SKILL.md` | How to read a design image into components, states and tokens |
| `.github/skills/design-system/SKILL.md` | GOAT tokens and the rules for using them |
| `.github/skills/responsive-design/SKILL.md` | Breakpoints and layout rules |
| `.github/skills/accessibility-audit/SKILL.md` | WCAG 2.2 AA checklist and report format |
| `.github/skills/component-testing/SKILL.md` | Vitest, Testing Library and Playwright conventions |
| `.github/skills/frontend-design/` | Copied from Anthropic. Visual design direction. |
| `.github/skills/web-design-guidelines/` | Copied from Vercel. Reviews UI code against published web interface guidelines. |

### Write your own skills

1. Start a Copilot session on `main` in your goat-app copy (Copilot app or `copilot` in a terminal).
2. Create the skill that turns an image into a plan. Paste this prompt:

   ```text
   Create a skill at .github/skills/design-image-to-code/SKILL.md for the GOAT repo.
   Frontmatter: name "design-image-to-code" and a description that says to use it whenever an
   agent works from a design image instead of a design tool file, such as
   design/goat-redesign-board.png.
   Body:
   - Inputs: the PNG (open and look at it), design/README.md and the SVG for exact values, and
     the current code in web/src. Written values win for numbers, the image wins for layout.
   - A procedure: regions with viewport width, components with props, every state shown and
     every state implied, tokens for every value, layout per breakpoint, visible text and prices
     checked against integer cents, and gaps the code or API cannot cover.
   - A Markdown output format with those sections.
   - Boundaries: describe, do not invent; do not write component code in this step.
   ```

3. Create the other four skills. Paste this prompt:

   ```text
   Create four skills in .github/skills/ for the GOAT storefront in web/. Each SKILL.md needs
   frontmatter with name and a description that says when to use it.
   1. design-system: the tokens from design/README.md as CSS custom properties in
      web/src/styles/tokens.css (--color-*, --text-*, --space-1 to --space-7, --radius-*,
      --shadow, --content-max 1200px, --target-min 44px). Rules: no raw hex or pixel spacing in
      components, allowed text color pairs at 4.5:1 (accent is never text on white), focus ring
      2px with 2px offset, money is integer cents formatted with formatCents.
   2. responsive-design: mobile first; 1 column below 640px with a sticky action bar; 2 columns
      from 640px; desktop from 1024px with max width 1200px and a sticky order summary. How to
      check at 375, 768 and 1280.
   3. accessibility-audit: a WCAG 2.2 AA checklist table (structure, semantics, images, forms,
      errors with aria-describedby, radio groups with arrow keys, keyboard, focus, contrast,
      targets, status messages, reflow, motion) and a findings report format with severity.
   4. component-testing: component tests in web/src/**/*.test.tsx with Vitest and Testing
      Library, browser tests in e2e/*.spec.ts with Playwright, visual baselines only in Linux
      and only after a person approves. Query by role and label. Never add React tests to tests/.
   ```

### Copy two skills that other teams published

You do not have to write every skill yourself. Two good ones already exist, and the exercises
repository has reviewed copies of them in [`shared/skills`](../../../shared/skills):

| Skill | Upstream | License | What it adds |
|---|---|---|---|
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills/tree/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design) | Apache 2.0 (`LICENSE.txt`) | Guidance for intentional visual design: hierarchy, typography, avoiding templated defaults |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/53b6e3ddf96b3fa83af97b1783ed805b582ad3a7/skills/web-design-guidelines) | MIT (`LICENSE`) | Reviews UI code against the [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) |

4. Read [`shared/skills/THIRD_PARTY.md`](../../../shared/skills/THIRD_PARTY.md). It records where
   each skill came from, the commit that was reviewed, and the license. Notice three habits:
   - **Pin a commit.** Copy from a specific commit you reviewed, not from a moving branch.
   - **Keep the license and attribution.** The license file travels with the skill.
   - **Do not edit the copy.** If you want different behavior, write your own skill that builds
     on it. That is what `design-image-to-code` does: it borrows the idea of a design-to-code
     skill, but works from an image instead of a design tool.
5. Copy both skills into your goat-app copy, with their license files:

   ```bash
   cp -R "$GOAT_EXERCISES/shared/skills/frontend-design" .github/skills/
   cp -R "$GOAT_EXERCISES/shared/skills/web-design-guidelines" .github/skills/
   ls .github/skills/frontend-design .github/skills/web-design-guidelines
   ```

   `web-design-guidelines` bundles its rules in `references/command.md`, a snapshot of one upstream
   commit, and tells the agent not to fetch rules from the network. Its SKILL.md records the
   snapshot's SHA-256. Confirm the two match:

   ```bash
   shasum -a 256 .github/skills/web-design-guidelines/references/command.md
   grep SHA-256 .github/skills/web-design-guidelines/SKILL.md
   ```

6. To update a copied skill later: read the upstream changes since the pinned commit, copy the new
   files over the old ones without local edits, update the pinned commit (and the checksum), and
   run this exercise again to confirm the agents still behave as expected. The steps are in
   `THIRD_PARTY.md` under "Updating a copied skill".

### Create the agents

7. Create the three agents. Paste this prompt:

   ```text
   Create three custom agents in .github/agents/ for the GOAT storefront. Each file needs
   frontmatter with name, description, and tools: ["read", "search", "execute", "edit", "web"].
   Each agent stays in its own scope and names the skills it uses.
   1. ui-designer: interprets design/goat-redesign-board.png (open the image) and
      design/README.md with the design-image-to-code and design-system skills. Returns a
      component inventory with states, a token table, the layout per breakpoint, and differences
      from web/src with board region and file:line. It never writes code.
   2. frontend-developer: builds responsive React components in web/src using tokens from
      web/src/styles/tokens.css, the design-system, responsive-design and component-testing
      skills, semantic HTML first, and integer cents for money. Leaves the API in src/ alone.
      Runs npm run typecheck and npm test.
   3. accessibility-reviewer: reviews web/src against WCAG 2.2 AA with the accessibility-audit
      skill and the board's rules (4.5:1 contrast, 2px focus ring with 2px offset, 44px
      targets). Reports findings with criterion, severity, location and fix. Does not fix.
   ```

8. Review the files. The `tools` lists are broader than these agents need. The designer, for
   example, has `edit` and `execute`. That is on purpose: you will audit and trim them in
   Exercise 4.
9. Reload so Copilot sees the new files (restart the CLI, or start a new app session). Run `/agent`
   and confirm all three agents appear. Run `/skills` and confirm all seven skills are listed.
10. Commit the files to `main` and push:

    ```bash
    git add .github/agents .github/skills
    git commit -m "Add storefront redesign agent team"
    git push
    ```

## 1B: Run the single-agent approach

Use one agent with no custom role. Start a **new** session on `main` (no agent selected) and paste:

```text
Compare the GOAT storefront in web/ with the redesign board in design/goat-redesign-board.png
(open the image; exact values are in design/README.md). Review it across three areas:
1. Visual design and tokens: colors, type, spacing, radius, components and their states.
2. Layout and responsiveness: structure at mobile 375, tablet 768 and desktop 1280.
3. Accessibility: semantic HTML, keyboard, focus, form errors, ARIA, contrast, touch targets.
Read only. Do not edit code, open pull requests, or install packages.
For each area, list the differences with the board region and the file and line, ordered by
impact, and say what you could not check.
```

While it runs, note how long it takes and how much of its context goes to each area.
Save the answer as `notes/1b-single-agent.md`. The `notes/` folder is in `.gitignore`, so your notes
stay local.

## 1C: Run the multi-agent approach

Now delegate the same three areas to the specialists. There is no coordinator agent in this
track: the main session writes the briefs and combines the results. Start a **new** session on
`main` and paste:

```text
Compare the GOAT storefront in web/ with the redesign board in design/goat-redesign-board.png.
Delegate three independent reviews at the same time, one per custom agent, as subagents:
1. ui-designer: visual design and tokens, using the design-image-to-code skill.
2. frontend-developer: layout and responsiveness at 375, 768 and 1280, using the
   responsive-design skill. Review only; do not edit code.
3. accessibility-reviewer: WCAG 2.2 AA, using the accessibility-audit skill.
Give each one a brief with the goal, inputs, boundaries (read only), and the output format from
its skill. When all three report, combine them into one list ordered by impact, and call out any
place where they disagree.
```

Watch the subagents start. In the CLI, run `/tasks` to see each one. Each gets its own brief and
its own context window, and only the designer spends its context on the image.
Save the answer as `notes/1c-multi-agent.md`.

You can also talk to one specialist directly: run `/agent` and choose `ui-designer`, or start the
CLI with `copilot --agent ui-designer`.

## Compare the two runs

Fill in this table. There is no single right answer; the point is to choose the smallest effective
system.

| Question | Single agent (1B) | Multi agent (1C) |
|---|---|---|
| Did it find that colors are hard-coded and do not match the board tokens? | | |
| Did it notice that each storage size is its own card, while the board has a storage selector? | | |
| Did it find the missing order summary, email field and tax line in checkout? | | |
| Did it say the email and autopay fields are not part of the order API? | | |
| Did it check that the email error must be linked with `aria-describedby`? | | |
| Did it flag that `accent` must not be used as text on white? | | |
| Did it describe the mobile sticky action bar? | | |
| Time to answer | | |
| Anything a human had to correct? | | |

Discussion: a design review has three areas that need different expertise and read different
inputs (the image, the CSS, the markup). Many teams find the specialists give more complete
answers here, while one agent is faster. Keep that trade-off in mind for Exercise 5.

## You should now have

- [ ] Three agents in `.github/agents/` on `main`
- [ ] Seven skills in `.github/skills/` on `main`: five you wrote and two copied with their licenses
- [ ] Two review reports and a completed comparison table
- [ ] A list of differences between the storefront and the board, which Exercise 2 fixes

## Catch up

If you fell behind, copy the reference files into your goat-app copy and commit them. Catch-up
also copies the two shared skills. Run this inside your copy:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating 1
git add .github && git commit -m "Catch up to exercise 1" && git push
```

Reference files: [`solutions/exercise-1`](../solutions/exercise-1).

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md)
