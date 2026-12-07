# CLAUDE.md — Mr. Winks' General Store

Higher-or-Lower reward game for Myner's "scan a product + review" activity.

- Spec: `docs/superpowers/specs/2026-12-06-general-store-higher-lower-design.md`
- Plan: `docs/superpowers/plans/2026-12-06-general-store-higher-lower.md`

## Rules
- `src/engine/` is pure TypeScript: no React, no DOM, no imports from `src/ui` or `src/dev`. Engine changes are test-first.
- The UI never computes odds, multipliers or payouts — it renders `quote()` / `payout()` from the engine.
- Reward numbers live only in `src/engine/config.ts`. Changing them must keep `simulate.test.ts` (payout budget) green.
- Randomness only through the seeded RNG (`mulberry32`); dev overrides go through an injected `DrawFn`, never flags in the rules.
- Before every commit: `npm run typecheck && npm run lint && npm test`.
- Small, conventional commits (`feat(engine): …`, `feat(ui): …`, `test: …`, `docs: …`).
