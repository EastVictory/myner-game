import { REWARD_CONFIG } from './config'
import { cashOut, createGame, guess, payout, quote, type GameState, type Quote } from './game'
import { mulberry32 } from './rng'
import type { Direction, RewardConfig } from './types'

export type Decision = Direction | 'cashOut'

export interface Strategy {
  name: string
  /** `rand` is a seeded RNG owned by the simulation, so random play stays reproducible. */
  decide(state: GameState, q: Record<Direction, Quote>, rand: () => number): Decision
}

export interface SimResult {
  strategy: string
  games: number
  meanPayout: number
  bustRate: number
  perfectRate: number
}

const other = (d: Direction): Direction => (d === 'higher' ? 'lower' : 'higher')
const guesses = (s: GameState) => s.history.length - 1

const cashOutAt = (k: number): Strategy => ({
  name: `cash-out-at-${k}`,
  decide: (s) => (guesses(s) >= k ? 'cashOut' : 'higher'),
})

export const STRATEGIES: readonly Strategy[] = [
  { name: 'always-higher', decide: () => 'higher' },
  { name: 'always-lower', decide: () => 'lower' },
  { name: 'random', decide: (_s, _q, rand) => (rand() < 0.5 ? 'higher' : 'lower') },
  { name: 'greedy', decide: (_s, q) => (q.higher.probability >= q.lower.probability ? 'higher' : 'lower') },
  {
    name: 'max-payout',
    decide: (_s, q) => ((q.higher.potIfCorrect ?? -1) >= (q.lower.potIfCorrect ?? -1) ? 'higher' : 'lower'),
  },
  // Cash-out strategies guess the likelier side, which is how a careful member plays.
  ...[1, 2, 3, 4].map((k) => {
    const base = cashOutAt(k)
    return {
      name: base.name,
      decide: (s: GameState, q: Record<Direction, Quote>): Decision =>
        guesses(s) >= k ? 'cashOut' : q.higher.probability >= q.lower.probability ? 'higher' : 'lower',
    }
  }),
]

/** Member ratings come in half steps from 1.0 to 5.0. */
const MEMBER_RATINGS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]

/** Play `games` seeded rounds with one strategy and report what they cost. */
export function simulate(
  strategy: Strategy,
  opts: { games: number; seed: number; config?: RewardConfig },
): SimResult {
  const config = opts.config ?? REWARD_CONFIG
  const ratingRand = mulberry32(opts.seed)
  const strategyRand = mulberry32(opts.seed ^ 0x9e3779b9)
  let total = 0
  let busts = 0
  let perfects = 0

  for (let i = 0; i < opts.games; i++) {
    const memberRating = MEMBER_RATINGS[Math.floor(ratingRand() * MEMBER_RATINGS.length)] as number
    let state = createGame({ seed: opts.seed + i, memberRating, config }).state
    while (state.status === 'playing') {
      const q = quote(state)
      let d = strategy.decide(state, q, strategyRand)
      if (d !== 'cashOut' && q[d].potIfCorrect === null) d = other(d)
      if (d !== 'cashOut' && q[d].potIfCorrect === null) d = 'cashOut'
      state = d === 'cashOut' ? cashOut(state).state : guess(state, d).state
    }
    total += payout(state)
    if (state.status === 'bust') busts++
    if (state.status === 'perfect') perfects++
  }

  return {
    strategy: strategy.name,
    games: opts.games,
    meanPayout: total / opts.games,
    bustRate: busts / opts.games,
    perfectRate: perfects / opts.games,
  }
}
