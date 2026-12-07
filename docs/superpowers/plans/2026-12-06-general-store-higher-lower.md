# General Store "Higher or Lower" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser-playable Higher-or-Lower reward game at Mr. Winks' General Store, with a pure, tested game engine, a simulated reward budget, a dev panel.

**Architecture:** `src/engine/` is pure TypeScript (no React, no DOM): seeded RNG, catalog, odds, an immutable game state machine, simulation. `src/ui/` renders engine state through a `useGame` hook built on `useReducer`. `src/dev/` holds the `?dev` panel, which talks to the engine only through its public API and an injectable draw function.

**Tech Stack:** Vite, React, TypeScript (strict), Vitest, @testing-library/react + jsdom, ESLint, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-06-general-store-higher-lower-design.md`

## Global Constraints

- follow the spec's cut order if behind: coin shower → dev-panel simulation table → keyboard shortcuts → lead-in star picker. Never cut engine tests or the budget simulation test.
- `src/engine/**` must not import React, the DOM, or anything from `src/ui` / `src/dev`.
- Reward config values, verbatim: `basePot: 50`, `maxCorrect: 5`, `targetStepReturn: 1.05`, `maxMultiplier: 8`, `maxPot: 1000`, `budgetMaxExpectedPayout: 75`.
- Multiplier: `m = min((targetStepReturn − t) / p, maxMultiplier)`; no minimum multiplier; `p = 0` → guess unavailable.
- Pot after a correct guess: `min(maxPot, max(pot + 1, Math.round(pot * m)))`.
- Catalog: ~24 products, unique ratings in 1.1–4.9, one decimal, none ending in .0 or .5. Member ratings: half steps 1.0–5.0.
- Survey summary lines: 3 questions × +50, completion bonus +100, plus game payout. 100 grains = 1 nugget.
- Characters: Miss Kiss hosts the lead-in, Mr. Winks hosts the game. Only character images actually used are copied into `public/characters/`; never commit the zip or videos.
- Lead-in product is fixed: "Cactus Cola". It is not on the shelf.
- Layout: portrait, phone-first, centred phone-width column (max ~430px) on desktop. Respect `prefers-reduced-motion`.
- Commit after every task with a conventional message; the history is part of the deliverable.

## Review Focus

1. **Rapid double taps on a guess button during the reveal** → exactly one guess is applied. Test in Task 8.
2. **Member rating at an extreme (5.0 or 1.0)** → the impossible direction is disabled, the other shows its honest small payout (×1.05), keyboard shortcut for the disabled side does nothing. Tests in Tasks 4 and 8.
3. **Pot near the cap or with a tiny multiplier** → never exceeds 1000, a correct guess always adds at least 1 grain. Test in Task 4.
4. **`?seed=` from the URL is garbage, negative or missing** → falls back to a random seed instead of NaN behaviour; a valid seed reproduces the same shelf. Test in Task 7.
5. **Small phone viewport (375×667) and desktop** → the game screen fits without scrolling and buttons stay ≥44px tall. Manual check in Task 8.

---

## File Structure

```
general-store/
  .github/workflows/ci.yml        typecheck + lint + test
  CLAUDE.md                       agent conventions
  README.md                       what, how to run, links to docs
  docs/how-it-was-built.md        AI workflow account
  public/characters/              mr-winks.svg, miss-kiss.svg, mort/muffin PNGs if used
  src/engine/
    types.ts                      shared types
    rng.ts                        mulberry32 + shuffle
    catalog.ts                    PRODUCTS + LEAD_IN_PRODUCT
    config.ts                     REWARD_CONFIG
    odds.ts                       probabilities, multiplier, quote
    game.ts                       createGame / guess / cashOut / payout
    draw.ts                       DrawFn, defaultDraw, forceDraw
    simulate.ts                   strategies + simulate()
    summary.ts                    summarize()
    index.ts                      public barrel
    *.test.ts
  src/ui/
    App.tsx                       screen flow: leadIn → game → summary
    useGame.ts                    reducer hook over engine
    params.ts                     parseParams(search)
    theme.css                     palette, fonts, buttons
    components/                   Header, ProductCard, SpeechBubble, StarPicker, CoinShower
    screens/                      LeadIn.tsx, Game.tsx, Ending.tsx, Summary.tsx
    *.test.tsx
  src/dev/DevPanel.tsx
  src/main.tsx
```

---

### Task 1: Scaffold, CI, conventions, assets

**Files:**
- Create: Vite React-TS project files at repo root, `vitest` config inside `vite.config.ts`, `src/setupTests.ts`, `.github/workflows/ci.yml`, `CLAUDE.md`, `README.md` (stub), `public/characters/*`, `src/engine/sanity.test.ts`
- Modify: `.gitignore` (node_modules, dist,)

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `test` (`vitest run`), `typecheck` (`tsc -b --noEmit` or `tsc --noEmit -p tsconfig.app.json`), `lint`.

- [ ] **Step 1: Scaffold.** The repo root already contains `docs/`, so scaffold into a temp dir and move up: `npm create vite@latest _tmp -- --template react-ts && cp -R _tmp/. . && rm -rf _tmp && npm i`.
- [ ] **Step 2: Add test deps.** `npm i -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`. In `vite.config.ts` add `test: { environment: 'jsdom', setupFiles: './src/setupTests.ts' }`; `setupTests.ts` imports `@testing-library/jest-dom/vitest`. Turn on `"strict": true` (already default) and `"noUncheckedIndexedAccess": true` in `tsconfig.app.json`.
- [ ] **Step 3: Write `src/engine/sanity.test.ts`:** `expect(1 + 1).toBe(2)`. Run `npm test` → 1 passed. Run `npm run build` → succeeds. Run `npm run lint` → no errors.
- [ ] **Step 4: CI.** `.github/workflows/ci.yml`: on push and pull_request; Node 22; `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`.
- [ ] **Step 5: Assets.** Copy from `../assets-and-videos/characters/`: `mr-winks.svg`, `miss-kiss.svg`, `mort_static_profile_picture.png` (summary corner, as in the real app). Nothing else.
- [ ] **Step 6: `CLAUDE.md`.** Short rules: engine is pure and test-first; UI never computes odds or payouts; config values live only in `config.ts`; run `npm run typecheck && npm run lint && npm test` before every commit; spec and plan paths.
- [ ] **Step 7: Delete `sanity.test.ts` and the Vite demo content (counter, logos); keep a placeholder `App` rendering "Mr. Winks' General Store". Run `npm run build`.**
- [ ] **Step 8: Commit** `chore: scaffold Vite + React + TS with Vitest, ESLint and CI`.

---

### Task 2: Types, seeded RNG, catalog

**Files:**
- Create: `src/engine/types.ts`, `src/engine/rng.ts`, `src/engine/catalog.ts`
- Test: `src/engine/rng.test.ts`, `src/engine/catalog.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // types.ts
  export type Direction = 'higher' | 'lower';
  export interface Product { id: string; name: string; icon: string; rating: number }
  export interface Card { product: Product; rating: number } // rating = member's for the first card
  export interface RewardConfig { basePot: number; maxCorrect: number; targetStepReturn: number; maxMultiplier: number; maxPot: number; budgetMaxExpectedPayout: number }
  // rng.ts
  export function mulberry32(seed: number): () => number;          // [0,1)
  export function shuffle<T>(items: readonly T[], rand: () => number): T[]; // Fisher–Yates, new array
  // catalog.ts
  export const PRODUCTS: readonly Product[];
  export const LEAD_IN_PRODUCT: Product; // { id: 'cactus-cola', name: 'Cactus Cola', ... }
  ```

- [ ] **Step 1: Write failing tests.**
  - `rng.test.ts`: `same seed gives same sequence` (first 5 values of `mulberry32(42)` equal across two instances); `different seeds differ`; `values are in [0,1)` over 10k draws; `shuffle is a permutation` (sorted result equals sorted input); `shuffle is deterministic for a seed`; `shuffle does not mutate input`.
  - `catalog.test.ts`: `has at least 20 products`; `ids are unique`; `ratings are unique`; `ratings are within 1.1–4.9 with one decimal` (`Math.round(r*10) === r*10` within 1e-9); `no rating ends in .0 or .5` (`Math.round(r*10) % 5 !== 0`); `lead-in product is not on the shelf`.
- [ ] **Step 2: Run** `npx vitest run src/engine` → FAIL (modules missing).
- [ ] **Step 3: Implement.** Catalog: ~24 Western general-store products (Prairie Beans, Saddle Soap, Sarsaparilla, Tumbleweed Tea, …) with ratings spread across the range, densest around 2.5–4.2 so most guesses are interesting. `icon` is a key for a simple inline SVG drawn in the UI task (emoji string allowed as fallback).
- [ ] **Step 4: Run** `npx vitest run src/engine` → PASS.
- [ ] **Step 5: Commit** `feat(engine): seeded RNG and product catalog with invariants`.

---

### Task 3: Reward config and odds

**Files:**
- Create: `src/engine/config.ts`, `src/engine/odds.ts`
- Test: `src/engine/odds.test.ts`

**Interfaces:**
- Consumes: `Product`, `RewardConfig`, `Direction` (Task 2).
- Produces:
  ```ts
  export const REWARD_CONFIG: RewardConfig; // values from Global Constraints
  export interface Probabilities { higher: number; lower: number; tie: number }
  export function probabilities(currentRating: number, shelf: readonly Product[]): Probabilities;
  export function multiplier(p: number, tie: number, config: RewardConfig): number | null; // null when p === 0
  export function potIfCorrect(pot: number, m: number, config: RewardConfig): number;
  ```

- [ ] **Step 1: Write failing tests** (use a small hand-built shelf of ratings `[1.2, 2.3, 3.1, 4.4]`):
  - `probabilities(3.0, shelf)` → `{ higher: 0.5, lower: 0.5, tie: 0 }`.
  - `probabilities(5.0, shelf)` → `higher 0`, `lower 1`.
  - `probabilities(3.1, shelf)` counts a tie: `tie 0.25`.
  - `multiplier(0.5, 0, REWARD_CONFIG)` → `2.1`; `multiplier(1, 0, …)` → `1.05`; `multiplier(0.1, 0, …)` → `8` (capped); `multiplier(0, 0, …)` → `null`.
  - `expected value never exceeds targetStepReturn`: for p in 0.01..1 step 0.01, `p * multiplier(p,0,cfg)! <= 1.05 + 1e-9`.
  - `potIfCorrect(50, 2.1, cfg)` → `105`; `potIfCorrect(5, 1.05, cfg)` → `6` (+1 floor beats round(5.25)=5); `potIfCorrect(990, 2, cfg)` → `1000` (cap).
- [ ] **Step 2: Run** `npx vitest run src/engine/odds.test.ts` → FAIL.
- [ ] **Step 3: Implement** per the formulas in Global Constraints.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(engine): reward config and odds-based multipliers`.

---

### Task 4: Game state machine and draw functions

**Files:**
- Create: `src/engine/draw.ts`, `src/engine/game.ts`, `src/engine/index.ts`
- Test: `src/engine/game.test.ts`

**Interfaces:**
- Consumes: Tasks 2–3.
- Produces:
  ```ts
  export type GameStatus = 'playing' | 'cashedOut' | 'bust' | 'perfect';
  export interface Quote { probability: number; multiplier: number | null; potIfCorrect: number | null }
  export interface GameState {
    seed: number; config: RewardConfig;
    current: Card; shelf: readonly Product[]; // remaining, in draw order
    history: readonly Card[];                  // revealed cards, oldest first, starting with the member card
    pot: number; correct: number; status: GameStatus;
  }
  export type GameEvent =
    | { type: 'game_started'; seed: number; memberRating: number; pot: number }
    | { type: 'guess_made'; direction: Direction; outcome: 'correct' | 'wrong' | 'tie'; revealed: Product; potBefore: number; potAfter: number }
    | { type: 'game_ended'; reason: 'cashedOut' | 'bust' | 'perfect'; payout: number };
  export interface Step { state: GameState; events: GameEvent[] }
  // draw.ts
  export type DrawFn = (state: GameState) => number; // index into state.shelf
  export const defaultDraw: DrawFn;                  // () => 0
  export function forceDraw(kind: 'higher' | 'lower' | 'tie'): DrawFn; // first matching shelf index, else 0
  // game.ts
  export function createGame(args: { seed: number; memberRating: number; config?: RewardConfig; catalog?: readonly Product[] }): Step;
  export function quote(state: GameState): Record<Direction, Quote>;
  export function guess(state: GameState, direction: Direction, draw?: DrawFn): Step;
  export function cashOut(state: GameState): Step;
  export function payout(state: GameState): number; // pot for cashedOut/perfect, 0 for bust/playing
  ```
  `createGame` shuffles the catalog with `mulberry32(seed)`; first card is `{ product: LEAD_IN_PRODUCT, rating: memberRating }`; pot = `config.basePot`. `guess`/`cashOut` throw `Error` when `status !== 'playing'`; `guess` throws when that direction's multiplier is `null`. Guesses used = `history.length - 1`. A tie leaves the pot unchanged and uses a guess. When guesses used reaches `maxCorrect` the game ends: `perfect` if `correct === maxCorrect`, otherwise `cashedOut` (pot kept; only reachable through ties, which the real catalog never produces).

- [ ] **Step 1: Write failing tests.**
  - `same seed and actions reproduce identical state` (deep equal after `createGame` + two `guess('lower')`).
  - `first card is the member's rating on Cactus Cola`; `pot starts at 50`; emits `game_started`.
  - `correct guess grows pot to the quoted value` (use `forceDraw('higher')`, assert `state.pot === quote(prev).higher.potIfCorrect`).
  - `revealed card becomes current and leaves the shelf`.
  - `wrong guess busts with payout 0` and emits `game_ended` with `reason: 'bust'`.
  - `five correct guesses end as perfect` (loop with `forceDraw` matching the chosen direction) and `payout === pot`.
  - `cash out keeps the pot`; `cashOut after the game ended throws`; `guess after bust throws`.
  - `member rating 5.0: higher is unavailable` (`quote().higher.multiplier === null`, `guess(s,'higher')` throws) and `lower pays ×1.05`.
  - `tie leaves pot unchanged` using a custom catalog that contains a product with the member's rating and `forceDraw('tie')`.
  - `state is not mutated` (freeze the input with `Object.freeze` deeply or compare a structuredClone before/after).
- [ ] **Step 2: Run** `npx vitest run src/engine/game.test.ts` → FAIL.
- [ ] **Step 3: Implement** `draw.ts`, `game.ts`; `index.ts` re-exports the public engine API (types, `createGame`, `guess`, `cashOut`, `quote`, `payout`, `forceDraw`, `defaultDraw`, `REWARD_CONFIG`, `PRODUCTS`, `LEAD_IN_PRODUCT`).
- [ ] **Step 4: Run** `npm test` → all engine tests PASS.
- [ ] **Step 5: Commit** `feat(engine): immutable game state machine with injectable draw`.

---

### Task 5: Strategy simulation and budget test

**Files:**
- Create: `src/engine/simulate.ts`
- Test: `src/engine/simulate.test.ts`

**Interfaces:**
- Consumes: Task 4 public API.
- Produces:
  ```ts
  export interface Strategy { name: string; decide(state: GameState, q: Record<Direction, Quote>): Direction | 'cashOut' }
  export const STRATEGIES: readonly Strategy[]; // always-higher, always-lower, random, greedy, max-payout, cash-out-at-1..4
  export interface SimResult { strategy: string; games: number; meanPayout: number; bustRate: number; perfectRate: number }
  export function simulate(strategy: Strategy, opts: { games: number; seed: number; config?: RewardConfig }): SimResult;
  ```
  Each game uses seed `opts.seed + i` and a member rating drawn uniformly from the 9 half steps 1.0–5.0 by a separate `mulberry32(opts.seed)`. A strategy that picks an unavailable direction falls back to the other; if both unavailable, cash out. `random` uses its own seeded RNG so results are deterministic. `greedy` picks the higher-probability direction; `max-payout` picks the larger `potIfCorrect`.

- [ ] **Step 1: Write failing tests.**
  - `every strategy stays within budget`: for each of `STRATEGIES`, `simulate(s, { games: 100_000, seed: 1 }).meanPayout <= REWARD_CONFIG.budgetMaxExpectedPayout` (75). Use `it.each` so failures name the strategy.
  - `no strategy exceeds the theoretical ceiling`: `meanPayout <= 50 * 1.05 ** 5 + 5` (≈69).
  - `simulate is deterministic` (same seed → identical `SimResult`).
  - `cash-out-at-1 never busts after cashing`: `bustRate < 1` and `perfectRate === 0`.
- [ ] **Step 2: Run** `npx vitest run src/engine/simulate.test.ts` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS; total test time under ~10 s (lower to 50k games if slower, and note it in the test).
- [ ] **Step 5: Print the table once** (`npx vitest run src/engine/simulate.test.ts --reporter=verbose` with a `console.table` in a `describe` that only logs) and paste the numbers into `README.md` under "Reward budget". Remove the log.
- [ ] **Step 6: Commit** `test(engine): 100k-game strategy simulations enforce the payout budget`.

---

### Task 6: Summary math and URL params

**Files:**
- Create: `src/engine/summary.ts`, `src/ui/params.ts`
- Test: `src/engine/summary.test.ts`, `src/ui/params.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export interface SummaryLine { label: string; grains: number }
  export function summarize(gamePayout: number): { lines: SummaryLine[]; totalGrains: number; nuggets: number };
  // lines: 'Review questions (3 × 50)' 150, 'Completion bonus' 100, "Mr. Winks' game" payout
  export const STARTING_BALANCE_NUGGETS = 33.91;
  export function parseParams(search: string): { dev: boolean; seed: number | null };
  ```

- [ ] **Step 1: Write failing tests.**
  - `summarize(257)` → `totalGrains 507`, `nuggets 5.07`; `summarize(0)` → `250`, `2.5`.
  - `parseParams('?dev')` → `{ dev: true, seed: null }`; `'?seed=123'` → `seed 123`; `'?seed=abc'`, `'?seed=-5'`, `'?seed=1.5'`, `''` → `seed null`; `'?dev=0'` → `dev false`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** Seeds are non-negative integers ≤ 2³²−1. **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: summary totals and URL params`.

---

### Task 7: UI shell — theme, header, lead-in, summary, app flow

**Files:**
- Create: `src/ui/theme.css`, `src/ui/useGame.ts`, `src/ui/App.tsx`, `src/ui/components/{Header,ProductCard,SpeechBubble,StarPicker}.tsx`, `src/ui/screens/{LeadIn,Summary}.tsx`, `src/ui/App.test.tsx`
- Modify: `src/main.tsx`, `index.html` (title, fonts)

**Interfaces:**
- Consumes: engine public API, `summarize`, `parseParams`.
- Produces:
  ```ts
  type Screen = 'leadIn' | 'game' | 'summary';
  export function useGame(opts: { seed: number; draw?: DrawFn }): {
    state: GameState | null; events: GameEvent[]; revealing: boolean;
    start(memberRating: number): void;
    guess(d: Direction): void;   // no-op while revealing or not playing
    cashOut(): void;             // no-op while revealing or not playing
    setDraw(draw: DrawFn): void; // dev panel hook
    restart(seed?: number): void;
  };
  ```
  `revealing` is true for the reveal animation duration (~700 ms; 0 ms under reduced motion), during which inputs are ignored. The lock must be a `useRef` checked synchronously in the handlers, not only React state: two clicks in the same frame both see the stale state value.

- [ ] **Step 1: Write failing test `App.test.tsx`:** `lead-in → game → cash out → summary`: render `<App />` with `?seed=1`, pick 4 stars, click "Play", click "Cash out", then "Continue"; expect the "Mr. Winks' game" summary line to show 50 grains and the total to read "3.00" nuggets (150 + 100 + 50 = 300 grains).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement theme.** Palette sampled from the videos: background `#F4A63A`→`#E8832A` gradient, panel brown `#7A3B1A`, deep `#4A2410`, cream `#FFF4DC`, action orange `#F28C1B`, ink `#1A1A1A`; 3–4px black outlines; Google Fonts "Rye" (display) + "Barlow Condensed" (body). Buttons ≥44px tall.
- [ ] **Step 4: Implement components and screens.** Header: top-right balance pill (`STARTING_BALANCE_NUGGETS`, updated on summary). LeadIn: Miss Kiss + speech bubble "Thanks for the review, sugar! Mr. Winks has a little game for you.", Cactus Cola card, StarPicker (half steps, default 4.0), "Play". Summary: Myner-style card listing `summarize()` lines, total in nuggets, Mort profile in the corner, "Play again" (new random seed).
- [ ] **Step 5: Implement `useGame` and `App`** (screen state, seed from `parseParams` or `Math.floor(Math.random() * 2**32)`). Game screen may be a placeholder with "Cash out" until Task 8.
- [ ] **Step 6: Run** `npm test` → PASS. `npm run dev` and look at it on a phone-width window.
- [ ] **Step 7: Commit** `feat(ui): theme, lead-in and summary screens with game flow`.

---

### Task 8: Game screen — cards, quoted buttons, reveal, endings

**Files:**
- Create: `src/ui/screens/Game.tsx`, `src/ui/screens/Ending.tsx`, `src/ui/components/CoinShower.tsx`, product icon SVGs in `ProductCard.tsx`, `src/ui/Game.test.tsx`

**Interfaces:**
- Consumes: `useGame`, `quote`, `payout`.

- [ ] **Step 1: Write failing tests (`Game.test.tsx`, render `App` with `?seed=7`, 4 stars):**
  - `buttons show the quoted pots` (text matches `quote(state).higher.potIfCorrect` etc. computed in the test from `createGame({ seed: 7, memberRating: 4 })`).
  - `double clicking a guess applies one guess` (`user.dblClick(higher)` → guess counter shows `1/5`).
  - `rating 5 disables Higher` (pick 5 stars; Higher button `toBeDisabled()`; pressing `ArrowRight`/`H` does nothing).
  - `keyboard: ArrowLeft guesses lower, C cashes out`.
  - `bust shows "So close, partner!" and Continue leads to summary with game +0`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement Game screen** per the spec's sketch: header `⛏ n/5` + balance; previous card with rating; Mr. Winks with speech bubble; next card face-down then flips to reveal; two buttons "▲ HIGHER → {pot}" / "▼ LOWER → {pot}"; "Cash out with {pot}". Keyboard: ←/L lower, →/H higher, C cash out, Enter continue.
- [ ] **Step 4: Implement endings:** Cash out (Mr. Winks tips hat line), Bust ("So close, partner!"), Perfect run (CoinShower, disabled under reduced motion). Each has "Continue" → summary.
- [ ] **Step 5: Run** `npm test` → PASS.
- [ ] **Step 6: Manual check** in the browser at 375×667 and desktop: no scrolling on the game screen, all three endings reachable, reduced-motion respected.
- [ ] **Step 7: Commit** `feat(ui): higher-or-lower game screen, reveal and endings`.

---

### Task 9: Dev panel (`?dev`)

**Files:**
- Create: `src/dev/DevPanel.tsx`, `src/dev/DevPanel.test.tsx`
- Modify: `src/ui/App.tsx` (render panel when `parseParams().dev`)

**Interfaces:**
- Consumes: `useGame().setDraw/restart`, `forceDraw`, `quote`, `simulate`, `STRATEGIES`, events.

- [ ] **Step 1: Write failing tests:**
  - `panel only renders with ?dev`.
  - `force higher then guess higher is correct` (click "Force next: higher", then Higher → pot equals the quote).
  - `jump to Bust shows the bust ending` (and same for Perfect, Cash out).
  - `restart with seed reproduces the shelf` (enter seed 123 twice → same first revealed product).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** a collapsible side drawer: seed field + restart; force next higher/lower/clear; jump-to-ending buttons (drive the engine with `forceDraw` + `guess`/`cashOut`, never by setting state directly); live odds/EV per button; event log; "Run simulation" button that runs `simulate` for each strategy at 20k games and shows a table.
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Commit** `feat(dev): debug panel with seed, forced draws, ending jumps and simulation`.

---

### Task 10: Docs and deploy

**Files:**
- Create: `docs/how-it-was-built.md`
- Modify: `README.md`, `src/ui/App.tsx` (small "How it was built" link to the GitHub doc, or render the markdown at `?about`; builder's choice)

- [ ] **Step 1: README:** one-paragraph pitch, live link placeholder, how to run (`npm i`, `npm run dev`, `npm test`), `?dev` and `?seed=` usage, architecture diagram (engine / ui / dev), reward model summary with the simulation table, links to spec, plan, `CLAUDE.md`, how-it-was-built.
- [ ] **Step 2: `how-it-was-built.md`:** phases with time spent; what AI did vs what the human decided; where AI output was corrected (e.g. builder check caught the min-multiplier exploit and the tie ceiling error); how tests and simulation guard the economy.
- [ ] **Step 3: Verify** `npm run typecheck && npm run lint && npm test && npm run build` all pass.
- [ ] **Step 4: Commit** `docs: README and how-it-was-built`.
