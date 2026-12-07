# Mr. Winks' General Store — "Higher or Lower" reward game

Design doc · 2026-12-06 · Myner case study (AI-Native Software Product Engineer)

## 1. Intent and the why

Myner is adding a new member activity: **scan a product you have at home, then answer a short review survey about it.** Like every Myner activity, it ends with a short game for a variable reward.

## 2. What exists today (from the videos)

- Each activity has a **place and a host**. Receipts → *Receipt Mine* with Mort (miner) and Muffin (donkey). Surveys → a *saloon* where bartender Pinch McGee asks questions as chat bubbles, then offers "Fancy a quick game too?" → *Dice McGee*.
- Both games are **push-your-luck with agency**:
  - Mine: 5×5 rock grid, up to 5 strikes (or "strike for me"), "Escape with N" cash-out at any time, hidden hazards (collapse, scary animal) lose everything. Endings: Escape, Animal Scare, Animal Scare (0), Collapse, Eureka (5/5).
  - Dice McGee: choose target 5–30 and less/exactly/greater; the shown reward scales with the odds; jackpot counter; "YOU WIN" coin shower.
- **Losses are softened** in character ("Yikes! That was close."). Then a **summary card** (e.g. +50 per question, +100 completion bonus, +257 game, total "4.07" nuggets), then a weekly streak screen.
- **Currency:** rewards are shown in gold grains; totals in nuggets. 50 + 100 + 257 = 407 grains = 4.07 nuggets, so **100 grains = 1 nugget**.
- The Mine video opens on an **internal debug menu** that jumps straight to each ending. The team already builds outcome-testing tools.
- **Look:** Western gold rush, warm orange/brown palette, thick black-outlined cartoon art, Western display type, a nugget counter top-right, big orange "CONTINUE" buttons.
- **Unused characters:** Miss Kiss (holds a sheet of paper) and Mr. Winks (gentleman, gesturing like a shopkeeper). This design casts them as hosts of the new activity.

## 3. Goals, non-goals, anti-goals

**Goals**
1. A playable, polished Higher-or-Lower game that fits the Myner look and the existing activity → game → summary pattern.
2. Game rules in a pure, UI-free, fully unit-tested TypeScript module; every round is reproducible from a seed.
3. A config-driven reward model with a **simulation test** that proves the expected cost per play stays within budget.
4. A dev panel (`?dev`) mirroring Myner's debug menu.


**Non-goals**
- Real product scanning, a real survey flow, a backend, accounts, persistence of balances, streaks, sound.
- A real product catalog or real ratings (a small fake catalog is fine).

**Anti-goals**
- Logic in React components. Untested reward math. Payouts that look random or unfair to the player.

## 4. Constraints

- Must run in a desktop and phone browser from a public link.
- Use only Myner's supplied characters; everything else (product art, backgrounds, UI) is ours.

## 5. Approaches considered

| Option | What it is | Trade-off | Verdict |
|---|---|---|---|
| **1. Higher or Lower** | Your own rating is the first card; guess whether each next product was rated higher or lower; build a pot, cash out any time | Ties directly to the review activity; push-your-luck like the Mine; odds are exact, so the reward model, simulation and tests carry real depth. Needs a small fake catalog. | **Chosen** |
| 2. Pan for Gold | Timing game: stop the shaking pan on the sweet spot | Fun feel, but time goes into animation.| Rejected |
| 3. Pick a Crate | Shuffle 3 crates, pick one | Fastest, but pure luck with no agency, shallow, and close to a slot machine | Rejected |

## 6. The experience

### 6.1 Flow
1. **Lead-in (mocked activity end).** One screen stands in for the scan and survey: a product card (e.g. "Cactus Cola") and a star selector where the member sets *their* rating (1–5 in half steps). Miss Kiss: "Thanks for the review, sugar! Mr. Winks has a little game for you." → **Play**.
2. **Game** at Mr. Winks' General Store (section 6.2).
3. **Summary card** in Myner's summary style: review survey 3 × +50, completion bonus +100, game +N grains, total in nuggets (100 grains = 1 nugget). **Play again** restarts with a new seed.

### 6.2 The game
```
 ⛏ 2/5                                   💰 1.34
 [ PREVIOUS: Cactus Cola ★3.8 ]   pot: 61 grains
     Mr. Winks: "Next item off the shelf… higher or lower?"
   [ ▲ HIGHER  → 213 ]          [ ▼ LOWER  → 92 ]
              [ Cash out with 61 ]
```
*(Example numbers: from ★3.8, 30% of the remaining shelf is rated higher and 70% lower, so ×3.5 vs ×1.5 on a pot of 61. The top-right counter is the member's mock lifetime balance in nuggets, as in the real app; it updates on the summary screen.)*

- The pot starts at **50 grains** (config). The first card is the member's own product and rating.
- Each turn the member guesses **Higher** or **Lower**. The next product is drawn from the remaining shelf (no repeats in a round) and revealed with its average member rating.
- **Each button shows the pot you'd have if that guess is right**, computed from the real odds. Likely guesses pay little; unlikely ones pay a lot.
- **Correct:** the pot grows to the shown value. **Wrong:** the game pot is lost. Survey points are never at risk.
- **No ties by construction:** every catalog rating is unique and never ends in .0 or .5, while the member rates in half steps, so two cards can never match. The engine still handles a tie defensively (pot unchanged, counts as a guess), and a test asserts the catalog invariant.
- The revealed card becomes the current card for the next guess.
- **Up to 5 correct guesses** (mirrors the Mine's 5 strikes). **Cash out** is available at any point after the first card.
- **Endings:** *Cash out* (Mr. Winks tips his hat), *Bust* (gentle, in character: "So close, partner!"), *Perfect run* 5/5 (coin-shower celebration, as in "YOU WIN").
- Keyboard: ← / → (or L / H) to guess, C to cash out, Enter to continue. Respect `prefers-reduced-motion`.
- Layout: portrait phone-first, centred in a phone-width column on desktop.

## 7. Reward model

All numbers live in one typed `rewardConfig`:

```ts
basePot: 50            // grains
maxCorrect: 5
targetStepReturn: 1.05 // expected value of one guess, relative to the current pot
maxMultiplier: 8
maxPot: 1000
budgetMaxExpectedPayout: 75 // grains per play, under the costliest strategy
```

**Odds.** With current rating `r` and remaining shelf `S`: `P(higher) = |{s ∈ S : s.rating > r}| / |S|`, and the same for lower and tie.

**Multiplier for a guess** with win probability `p` and tie probability `t`: `m = min((targetStepReturn − t) / p, maxMultiplier)` (with `t = 0` by construction). There is deliberately **no minimum multiplier**: a floor would pay more than the target on near-certain guesses and make them exploitable. The cap only ever lowers expected value. So every guess has expected value ≤ `targetStepReturn` × pot: taking a risk is slightly rewarded and every guess is fair. Pots are rounded to whole grains, with a correct guess always adding at least +1 grain. If `p = 0` (e.g. "higher" from the top-rated card), that button is disabled; a near-certain guess shows its honest, small payout.

**Why the budget framing:** for Myner, game payouts are a marketing cost, so the number that matters is **expected payout per play**, not a house edge. The simulation (section 8) checks that this stays under `budgetMaxExpectedPayout` for every strategy, including the costliest one. Because there are no ties, a round has at most 5 guesses, and each guess's expected value is ≤ 1.05 × pot, the expected payout of any strategy is ≤ 50 × 1.05⁵ ≈ 64 grains (plus at most ~5 grains from the +1 rounding floor). The simulation confirms this against the 75-grain budget.

**Catalog.** ~24 fake products (Western-general-store flavour: Prairie Beans, Saddle Soap …), each with a **unique** average rating from 1.1 to 4.9 to one decimal, never ending in .0 or .5, spread so most guesses are interesting. Stored as a typed TS file.

**First card.** The lead-in product (Cactus Cola) is the member's own product. It is **not** on the shelf, and the first value is the **member's rating** (half steps from 1 to 5). The lead-in product is fixed; the seed only shuffles the shelf. So `seed + member rating + actions` fully reproduce a round.

## 8. Architecture

```
general-store/
  src/engine/      pure TS, no React, no DOM
    rng.ts         seeded PRNG (e.g. mulberry32)
    catalog.ts     product data + types
    odds.ts        probabilities + multipliers from config
    game.ts        state machine: createGame / guess / cashOut → new state + event
    config.ts      rewardConfig
    *.test.ts      unit tests
    simulate.test.ts  100k-game simulations per strategy
  src/ui/          React screens/components; read engine state, dispatch actions
  src/dev/         DevPanel
  public/characters/  copied character images (only those used)
  docs/            specs/, plans/, how-it-was-built.md
  CLAUDE.md  README.md  .github/workflows/
```

- **Engine API (shape, not final):** `createGame({config, catalog, seed, firstCard})`, `guess(state, 'higher' | 'lower')`, `cashOut(state)`. Each returns a new immutable, serializable state plus an event (`correct`, `tie`, `bust`, `cashedOut`, `perfect`). The UI drives it through `useReducer`.
- **Determinism:** the seed and the action list fully determine a round. Dev overrides (force the next card) go through an injectable draw function, never through flags in the rules.
- **Simulation tests:** strategies *always-higher*, *always-lower*, *random*, *greedy* (pick the higher-probability side), *max-payout* (always take the higher multiplier), *never cash out*, *cash out at k*. Each is run over 100k seeded games; the test fails if mean payout exceeds `budgetMaxExpectedPayout`. Fixed seeds keep them deterministic.
- **Event log:** the engine emits typed events (`game_started`, `guess_made`, `game_ended` with payout). The UI logs them to the dev panel, showing where analytics would hook in.

## 9. Dev panel (`?dev`)

Mirrors Myner's debug menu:
- Show and set the seed; restart with a seed.
- Force the next card: higher / lower / tie.
- Jump straight to any ending: Cash out, Bust, Perfect run.
- Live odds and expected value of each button; current pot and guesses.
- Event log.
- Simulation summary table (mean payout per strategy), produced by the same engine code.

## 10. Showing the AI workflow

- `docs/superpowers/specs/` — this design doc. `docs/superpowers/plans/` — the implementation plan.
- `CLAUDE.md` — project conventions for AI agents (engine purity, test-first for engine changes, commands).
- `docs/how-it-was-built.md` — a short, honest account: what AI did, what the human decided, where AI output was corrected, and time spent per phase. It's linked from the README and from a small "How it was built" link in the demo.

## 11. Tech and delivery (builder's calls, stated)

- Vite + React + TypeScript (strict), Vitest, ESLint. Plain CSS or CSS modules.
- GitHub Actions: typecheck, lint, test on every push.

## 13. Left to the builder

- Exact catalog contents, product art (simple drawn SVG icons; emoji only as a fallback), fonts (a Western display face plus a condensed body face), colours sampled from the videos.
- Exact copy for Mr. Winks and Miss Kiss, in the warm, joking tone of the existing app.
- Animation details for card reveal and endings.
- PRNG choice, file-level structure within the layout above, styling approach.
