import { describe, expect, it } from 'vitest'
import { REWARD_CONFIG } from './config'
import { STRATEGIES, simulate } from './simulate'

const GAMES = 100_000
const results = STRATEGIES.map((s) => simulate(s, { games: GAMES, seed: 1 }))

describe('payout budget (100k simulated games per strategy)', () => {
  it.each(results.map((r) => [r.strategy, r] as const))(
    '%s stays within the budget',
    (_, r) => {
      expect(r.games).toBe(GAMES)
      expect(r.meanPayout).toBeLessThanOrEqual(REWARD_CONFIG.budgetMaxExpectedPayout)
    },
  )

  it.each(results.map((r) => [r.strategy, r] as const))(
    '%s stays under the theoretical ceiling of 50 × 1.05^5 (+5 rounding)',
    (_, r) => {
      expect(r.meanPayout).toBeLessThanOrEqual(50 * 1.05 ** 5 + 5)
    },
  )

  it('covers the strategies a member could plausibly use', () => {
    expect(STRATEGIES.map((s) => s.name)).toEqual(
      expect.arrayContaining(['always-higher', 'always-lower', 'random', 'greedy', 'max-payout', 'cash-out-at-1']),
    )
  })
})

describe('simulate', () => {
  it('is deterministic for a seed', () => {
    const s = STRATEGIES.find((x) => x.name === 'random')!
    expect(simulate(s, { games: 2_000, seed: 5 })).toEqual(simulate(s, { games: 2_000, seed: 5 }))
  })

  it('cash-out-at-1 never runs the table and sometimes busts', () => {
    const r = results.find((x) => x.strategy === 'cash-out-at-1')!
    expect(r.perfectRate).toBe(0)
    expect(r.bustRate).toBeGreaterThan(0)
    expect(r.bustRate).toBeLessThan(1)
  })

  it('never-cash-out reaches a perfect run some of the time', () => {
    const r = results.find((x) => x.strategy === 'greedy')!
    expect(r.perfectRate).toBeGreaterThan(0)
  })
})
