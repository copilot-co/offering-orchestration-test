# Scenario: Customer fire drill (autopay overcharge)

This folder powers the storyline used throughout the deck and every exercise.

| Folder | Purpose |
|---|---|
| `files/` | The "Add autopay discount to plan billing" change and `data/support-tickets.json`. `node scripts/training.mjs setup customer-fire-drill` copies it onto `main` in your goat-app copy and commits it. |
| `issues/` | Six customer issues. Setup opens them with the track labels. `--local` skips them. |
