# Exercise 1: Approaches to agent coordination

> Deck section: **Approaches to agent coordination** (exercise slide: Agents, Single, Multi)

GOAT's design team handed over a redesign board for the storefront. It is one image,
`design/goat-redesign-board.png`, with no design tool file behind it. In this exercise you build a
small team of specialist agents, use one agent to find the biggest redesign gaps, then orchestrate
a dependency-aware review to decide which changes are feasible and how to address them safely.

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
| 1A Build Your Agent Team | Create and configure specialized agents. | Add a designer, a developer and an accessibility reviewer, one skill of your own, and one skill copied from open source. |
| 1B Triage the redesign | Identify the largest visible gaps and one unresolved implementation question. | Leave a bounded, evidence-backed starting point. |
| 1C Orchestrate a design decision | Split the review by expertise, map constraints, and verify one high-risk finding. | Produce a feasible, dependency-ordered change plan without writing code. |

## Starting state

- You finished [Exercise 0: Setup](../../../shared/exercises/00-setup.md) with this track. `main`
  is green and has the board in `design/`.
- The storefront runs: `npm run build && npm start`, then open http://localhost:3000. Look at it
  next to `design/goat-redesign-board.png`.
- Optional: read `design/README.md`. It writes out the board's tokens and states, so you can check
  what agents tell you.

## 1A: Build Your Agent Team

Custom agents give a specialist a role, instructions and tools. Skills bundle a reusable process
that any agent can load. You will write one skill, copy one that another team published, and
create three agents.

| File | Role |
|---|---|
| `.github/agents/ui-designer.agent.md` | Reads the board image: components, layout, spacing, typography, tokens. Does not write code. |
| `.github/agents/frontend-developer.agent.md` | Builds responsive React components in `web/` with the design tokens |
| `.github/agents/accessibility-reviewer.agent.md` | Reviews semantic HTML, keyboard use, ARIA and contrast against WCAG 2.2 AA |
| `.github/skills/design-image-to-code/SKILL.md` | You write it. Reads a design image into components, states, GOAT tokens and breakpoints. |
| `.github/skills/web-design-guidelines/` | You borrow it from Vercel. Reviews UI code for accessibility and UX against published web interface guidelines. |

### Write your own skill

1. Start a Copilot session on `main` in your goat-app copy (Copilot app, Copilot CLI, or preferred IDE).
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
   - Tokens: the values from design/README.md as CSS custom properties in
     web/src/styles/tokens.css (--color-*, --text-*, --space-1 to --space-7, --radius-*,
     --shadow, --content-max 1200px, --target-min 44px). Rules: no raw hex or pixel spacing in
     components, allowed text color pairs at 4.5:1 (accent is never text on white), focus ring
     2px with 2px offset, money is integer cents formatted with formatCents.
   - Breakpoints: mobile first; 1 column below 640px with a sticky action bar; 2 columns from
     640px; desktop from 1024px with max width 1200px and a sticky order summary.
   - Boundaries: describe, do not invent; do not write component code in this step.
   ```

### Borrow a skill another team published

You do not have to write every skill yourself. A good accessibility and UX review skill already
exists, and the exercises repository has a reviewed copy in
[`shared/skills`](../../../shared/skills):

| Skill | Upstream | License | What it adds |
|---|---|---|---|
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/53b6e3ddf96b3fa83af97b1783ed805b582ad3a7/skills/web-design-guidelines) | MIT (`LICENSE`) | Reviews UI code against the [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines): accessibility, focus, forms, typography and more |

3. Read [`shared/skills/THIRD_PARTY.md`](../../../shared/skills/THIRD_PARTY.md). It records where
   the skill came from, the commit that was reviewed, and the license. Notice three habits:
   - **Pin a commit.** Copy from a specific commit you reviewed, not from a moving branch.
   - **Keep the license and attribution.** The license file travels with the skill.
   - **Do not edit the copy.** If you want different behavior, write your own skill that builds
     on it. That is what `design-image-to-code` does: it borrows the idea of a design-to-code
     skill, but works from an image instead of a design tool.
4. Copy the skill into your goat-app copy, with its license file:

   ```bash
   cp -R "$GOAT_EXERCISES/shared/skills/web-design-guidelines" .github/skills/
   ls .github/skills/web-design-guidelines
   ```

   `web-design-guidelines` bundles its rules in `references/command.md`, a snapshot of one upstream
   commit, and tells the agent not to fetch rules from the network. Its SKILL.md records the
   snapshot's SHA-256. Confirm the two match:

   ```bash
   shasum -a 256 .github/skills/web-design-guidelines/references/command.md
   grep SHA-256 .github/skills/web-design-guidelines/SKILL.md
   ```

5. To update a copied skill later: read the upstream changes since the pinned commit, copy the new
   files over the old ones without local edits, update the pinned commit (and the checksum), and
   run this exercise again to confirm the agents still behave as expected. The steps are in
   `THIRD_PARTY.md` under "Updating a copied skill".

### Create the agents

6. Create the three agents. Paste this prompt:

   ```text
   Create three custom agents in .github/agents/ for the GOAT storefront. Each file needs
   frontmatter with name, description, and tools: ["read", "search", "execute", "edit", "web"].
   Each agent stays in its own scope and names the skills it uses.
   1. ui-designer: interprets design/goat-redesign-board.png (open the image) and
      design/README.md with the design-image-to-code skill. Returns a component inventory with
      states, a token table, the layout per breakpoint, and differences from web/src with board
      region and file:line. It never writes code.
   2. frontend-developer: builds responsive React components in web/src using tokens from
      web/src/styles/tokens.css and the breakpoints in the design-image-to-code skill,
      semantic HTML first, and integer cents for money. Leaves the API in src/ alone.
      Adds a component test for each change. Runs npm run typecheck and npm test.
   3. accessibility-reviewer: reviews web/src against WCAG 2.2 AA with the
      web-design-guidelines skill and the board's rules (4.5:1 contrast, 2px focus ring with
      2px offset, 44px targets). Reports findings with criterion, severity, location and fix. Does not fix.
   ```

7. Review the files. The `tools` lists are broader than these agents need. The designer, for
   example, has `edit` and `execute`. That is on purpose: you will audit and trim them in
   Exercise 4.
8. Run `/agent` and confirm all three agents appear. Run `/skills` and confirm both skills are listed. If you don't see them, reload so Copilot sees the new files (restart the CLI, or start a new app session).
9. Commit the files to `main` and push:

   ```bash
   git add .github/agents .github/skills
   git commit -m "Add storefront redesign agent team"
   git push
   ```

## 1B: Run the single-agent approach

Use one agent with no custom role. Start a **new** session on `main` (no agent selected) and paste:

```text
Compare the GOAT storefront in web/ with the redesign board in design/goat-redesign-board.png
(open the image; exact values are in design/README.md). Identify the three highest-impact visible
gaps and cite each board region and relevant file and line. Do not do a full accessibility or
responsive audit yet.
Read only. Do not edit code, open pull requests, or install packages.
End with the single most important question you need answered before proposing an implementation
order. Say what you could not verify.
```

Save the answer as `notes/1b-single-agent.md`, including the unresolved question. The `notes/`
folder is in `.gitignore`, so your notes stay local.

## 1C: Orchestrate a feasible design review

Do not repeat the full review. Start a **new** session on `main` with no custom agent selected so
the main agent can delegate. First ask it for a delegation plan only:

```text
Use notes/1b-single-agent.md as a lead, not as verified truth. Do not start subagents yet.
Propose a small review plan for the highest-impact gaps. For each assignment give its goal, exact
inputs, read-only boundaries, output, and success check. Mark what can run in parallel and what
depends on another result. Include the designer's board interpretation, responsive feasibility at
375, 768 and 1280, and an accessibility check. Identify one design requirement that may be blocked
by the existing API or markup. Wait for my approval before delegating.
```

Review and revise the plan so each specialist gets only the evidence needed for its scope, and the
frontend developer is explicitly review-only. Save it as `notes/1c-delegation-plan.md`, then ask
the main agent to execute the revised plan. In the CLI, run `/tasks` to inspect the work.

When the reports arrive, choose the highest-impact claim that could change the implementation
order. Ask only the relevant specialist for a targeted source-based verification. Do not repeat the
full board review. If the finding is already supported, explain why another pass is unnecessary.
Reconcile the reports into a no-code change plan: requirement, board evidence, code evidence,
feasibility, accessibility risk, dependencies, and what remains unverified. Save it as
`notes/1c-multi-agent.md`.

## Review the orchestration

Use the two notes to assess the review plan and its evidence.

| Question | Finding |
|---|---|---|
| Did the briefs separate visual interpretation, responsive feasibility, and accessibility without asking every agent to reread everything? | |
| Which requirement depends on API or markup support? Cite the evidence and explain the dependency. | |
| Did the targeted follow-up resolve a high-impact uncertainty or reveal that it was already resolved? | |
| What work did the plan avoid repeating? Was the follow-up worth its cost? | |
| What is the recommended implementation order, and what remains unverified? | |

Discussion: this is not just three independent audits. The board may imply a control or state the
current API cannot represent, and an inaccessible interaction should not be implemented just
because it matches the image. A useful team surfaces those constraints before code is written.
Keep that dependency-first approach in mind for Exercise 5.

## You should now have

- [ ] Three agents in `.github/agents/` on `main`
- [ ] Two skills in `.github/skills/` on `main`: `design-image-to-code`, which you wrote, and
      `web-design-guidelines`, copied with its license
- [ ] A triage note, reviewed delegation plan, final change plan, and completed orchestration review
- [ ] A prioritized, dependency-aware change plan for Exercise 2

## Catch up

If you fell behind, copy the reference files into your goat-app copy and commit them. Catch-up
also copies the shared skill. Run this inside your copy:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating 1
git add .github && git commit -m "Catch up to exercise 1" && git push
```

Reference files: [`solutions/exercise-1`](../solutions/exercise-1).

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md)
