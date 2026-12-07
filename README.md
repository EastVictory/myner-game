# Mr. Winks' General Store

A **Higher or Lower** reward game for Myner's new activity: a member scans a product they have at home, reviews it, then plays a short game for a variable reward.

**Try it:** run it locally (below) and open the dev server. Add `?dev` to the URL for the debug panel, and `?seed=123` to replay a shelf.

## The game

1. **Review complete.** Miss Kiss thanks you, and you set your star rating for Cactus Cola.
2. **Mr. Winks' game.** Your rating is the first card. Guess whether the next product off the shelf was rated **higher or lower** by other members. Each button shows the pot you'd win, priced from the real odds. Cash out any time; up to 5 guesses; a wrong guess loses only the game pot.
3. **Summary.** Review points (always kept) plus the game reward, in Myner's summary style.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173  (try /?dev&seed=42)
npm test           # 102 tests, incl. 100k-game payout simulations
npm run typecheck && npm run lint && npm run build
```

## Architecture

```
src/engine/   pure TypeScript: no React, no DOM — fully unit-tested
  rng.ts        seeded PRNG (mulberry32) + shuffle
  catalog.ts    24 products; ratings unique and never .0/.5, so no ties are possible
  config.ts     the reward economy (one place to tune)
  odds.ts       probabilities → multipliers → pot if correct
  game.ts       immutable state machine: createGame / guess / cashOut / quote / payout
  draw.ts       injectable "which card is next" (dev/test overrides go here, not into the rules)
  simulate.ts   strategy simulations used by tests and the dev panel
src/ui/       React screens; render engine output, never compute odds or payouts
src/dev/      ?dev panel: seed, forced draws, jump to any ending, live odds/EV, event log, simulation
```

- **Deterministic:** seed + member rating + actions reproduce any round exactly.
- **Input safety:** a synchronous lock (≥300 ms) means a fast double tap can't place two guesses.
- **Accessible:** keyboard play (← lower, → higher, C cash out), labelled controls, `prefers-reduced-motion` respected.

## Reward budget

Each guess pays `min(1.05 / P(win), 8)` × pot (whole grains, at least +1 below the cap; at 1,000 the guesses close and the member cashes out), so every guess is fair and slightly rewards risk. Mean payout per play over 100,000 simulated games per strategy. `simulate.test.ts` fails CI if any strategy averages more than 75 grains:

| Strategy | Mean payout (grains) | Bust | Perfect run |
|---|---|---|---|
| always-higher | 24.7 | 96.6% | 1.9% |
| always-lower | 24.0 | 96.9% | 1.5% |
| random | 36.4 | 94.0% | 4.8% |
| greedy | 64.4 | 76.4% | 23.6% |
| max-payout | 21.0 | 97.8% | 0.2% |
| cash-out-at-1 | 52.6 | 19.5% | 0.0% |
| cash-out-at-2 | 55.4 | 40.3% | 0.0% |
| cash-out-at-3 | 58.1 | 56.3% | 0.0% |
| cash-out-at-4 | 60.8 | 68.0% | 0.0% |

## How it was built

Spec → builder check → plan → test-first build → whole-branch review, with an AI coding agent doing most of the work and the human making the product calls. See [docs/how-it-was-built.md](docs/how-it-was-built.md), the [design doc](docs/superpowers/specs/2026-12-06-general-store-higher-lower-design.md), the [plan](docs/superpowers/plans/2026-12-06-general-store-higher-lower.md) and [CLAUDE.md](CLAUDE.md). It also covers the production next step: **server-decided outcomes**.

Characters © Myner, used for this case study.
