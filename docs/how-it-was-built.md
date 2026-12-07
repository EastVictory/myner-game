# How it was built

This demo was built AI-native: a human set direction and made the product calls, and an AI coding agent (Claude Code) did most of the research, writing and implementation inside a deliberate process. This page is an honest account of who did what.

## The process

| Phase | What happened | Artifact |
|---|---|---|
| 1. Understand | The agent pulled frames from the three case-study videos (there was no ffmpeg, so it wrote a small Swift/AVFoundation extractor), read the brief, and catalogued the existing patterns: a place and host per activity, push-your-luck games, softened losses, the summary card, the grains→nuggets currency, and the internal debug menu. It noticed that two characters (Miss Kiss, Mr. Winks) are unused and proposed them as hosts of the new activity. | conversation |
| 2. Decide | One question at a time, the human set the goal (*show engineering depth and AI-native product development*), the audience (reviewers will play the link **and** read the code), the game (Higher or Lower over three alternatives). | [design doc](superpowers/specs/2026-12-06-general-store-higher-lower-design.md) |
| 3. Check the design | A fresh agent read the design as if it had to build from it. It found a real exploit: a 1.1× minimum multiplier would have overpaid near-certain guesses. It also found that ties broke the stated payout ceiling. Both were fixed in the design before any code existed: no minimum multiplier, and a catalog whose ratings can never tie. | design doc commit `55aa9ca` |
| 4. Plan | A task-by-task plan with exact interfaces, test names, and a "Review Focus" list of failure modes no task covered (e.g. double taps, extreme ratings, bad URL seeds). | [plan](superpowers/plans/2026-12-06-general-store-higher-lower.md) |
| 5. Build | Test-first, one commit per task, with a ledger of every decision that deviated from the plan. | `git log` |
| 6. Review | A fresh reviewer read the whole branch against the spec and plan. | final commits |

## Where the human decided

- What success means: depth that shows both in the link and in the repo.
- Which game, and why it fits: it reuses the member's own review rating, and it has the Mine's "know when to stop" feel.

## Where AI output was corrected

- **Design review caught a payout exploit** (minimum multiplier) and a wrong ceiling argument (ties) before any code was written.
- **TDD caught a real UI bug.** The double-tap test failed for a real reason. With an instant reveal (reduced motion), the input lock released between two taps and both guesses counted. Fix: inputs stay locked for at least 300 ms after a guess, whatever the animation does.
- Plan deviations are recorded as rulings, e.g. keeping the template's oxlint instead of ESLint, and giving the dev panel a scripted `play()` so ending jumps go through the engine instead of editing state.

## Deviations from the spec

Every deviation from the plan was recorded as a ruling while building. These two depart from the design doc itself:

- **React state plus refs instead of `useReducer`.** The tap lock has to be checked synchronously in the click handler: two taps in the same frame both see stale React state. A ref does that and a reducer can't, so `useGame` keeps the engine state in a ref, mirrors it into React state for rendering, and still changes it only through engine calls.
- **No "Force tie" button in the dev panel.** The catalog makes ties impossible: every rating is unique and never ends in .0 or .5, while members rate in half steps. A tie button could never do anything. The engine still handles ties defensively, and that path is unit-tested with a custom catalog.

## After the final review

The fresh reviewer's minor findings were fixed as well, each with a test that failed first:
- A pending reveal timer is now cancelled on restart, dev jumps and unmount, so it can't unlock a later game early.
- 48 px − / + steppers make exact half-star ratings easy on phones.
- The dev panel warns when a forced draw can't apply.
- The ending is a real modal dialog (`aria-modal` plus a focus trap).

## UI pass from the video references

A second visual pass matched the screens to the app's own look. The agent studied full-resolution frames from the videos, then drew its own SVG icons in that style: a white pickaxe counter, a money-sack balance pill, a faceted nugget, a grain pile with a sparkle, and gold coins stamped with a pickaxe for the win shower. It also switched to the app's handwritten in-game font, pale-blue speech bubbles, flat orange buttons with brown borders, plank signs, and the framed summary board with a receipt card. The store got a plank-and-shelf interior, a price-tag pot, and guess feedback: a sparkle and floating "+N" for a correct guess, a shake for a wrong one. The `?dev` toggle became the app's orange corner wrench.

A follow-up pass fixed crowded buttons by copying the app's layout. The main action sits alone at the bottom, as Continue does. Cash out, the safe exit, became a compact pill set apart from the guess buttons under "or play it safe", like the Mine's "Escape with…", so a hurried thumb can't hit it by mistake. The keyboard hint is hidden on touch screens. The layout fits an iPhone SE (375×667) without scrolling.

## How the economy is kept honest

- Odds are exact: the next card is uniform over the remaining shelf.
- Each button pays `min(1.05 / p, 8)` × pot, so every guess has expected value ≤ 1.05 × pot, a correct guess adds at least 1 grain, and at the 1,000 cap the guess buttons close so a guess can never be pure downside.
- `simulate.test.ts` plays 100,000 seeded games for each of 9 strategies and fails CI if any averages more than 75 grains per play. The best strategy (always take the likelier side) averages about 64.

## Next step: server-decided outcomes

In this demo the browser draws the next card. In production it must not: anyone can edit browser code and pay themselves. Because `src/engine` is pure TypeScript with no DOM, it can move to the server unchanged:

```
POST /api/games                 { memberRating }       → { gameId, view }      // server picks and keeps the seed
POST /api/games/:id/guess       { direction }          → { view, events }
POST /api/games/:id/cash-out                           → { view, payout }
```

- The server holds `GameState`. The client receives only a *view*: the current card, the pot, and `quote()`. The shelf order is never sent.
- `payout` is credited server-side from the `game_ended` event, with an idempotency key per game.
- The same seed and action list reproduce any disputed round exactly, which is useful for support and fraud review.
- The `GameEvent` stream the dev panel shows is already shaped for analytics (`game_started`, `guess_made`, `game_ended`).
