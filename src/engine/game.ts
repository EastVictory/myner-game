import { LEAD_IN_PRODUCT, PRODUCTS } from './catalog'
import { REWARD_CONFIG } from './config'
import { defaultDraw, type DrawFn } from './draw'
import { multiplier, potIfCorrect, probabilities } from './odds'
import { mulberry32, shuffle } from './rng'
import type { Card, Direction, Product, RewardConfig } from './types'

export type GameStatus = 'playing' | 'cashedOut' | 'bust' | 'perfect'

export interface Quote {
  probability: number
  multiplier: number | null
  potIfCorrect: number | null
}

export interface GameState {
  seed: number
  config: RewardConfig
  current: Card
  /** Remaining products, in draw order. */
  shelf: readonly Product[]
  /** Revealed cards, oldest first, starting with the member's card. */
  history: readonly Card[]
  pot: number
  correct: number
  status: GameStatus
}

export type GameEvent =
  | { type: 'game_started'; seed: number; memberRating: number; pot: number }
  | {
      type: 'guess_made'
      direction: Direction
      outcome: 'correct' | 'wrong' | 'tie'
      revealed: Product
      potBefore: number
      potAfter: number
    }
  | { type: 'game_ended'; reason: 'cashedOut' | 'bust' | 'perfect'; payout: number }

export interface Step {
  state: GameState
  events: GameEvent[]
}

export function createGame(args: {
  seed: number
  memberRating: number
  config?: RewardConfig
  catalog?: readonly Product[]
}): Step {
  const { seed, memberRating, config = REWARD_CONFIG, catalog = PRODUCTS } = args
  const current: Card = { product: LEAD_IN_PRODUCT, rating: memberRating }
  const state: GameState = {
    seed,
    config,
    current,
    shelf: shuffle(catalog, mulberry32(seed)),
    history: [current],
    pot: config.basePot,
    correct: 0,
    status: 'playing',
  }
  return { state, events: [{ type: 'game_started', seed, memberRating, pot: state.pot }] }
}

/**
 * What each button pays right now. The UI renders this; it never computes odds itself.
 * Once the pot reaches maxPot a guess could only lose, so both directions are closed.
 */
export function quote(state: GameState): Record<Direction, Quote> {
  const probs = probabilities(state.current.rating, state.shelf)
  const capped = isPotCapped(state)
  const one = (p: number): Quote => {
    const m = capped ? null : multiplier(p, probs.tie, state.config)
    return { probability: p, multiplier: m, potIfCorrect: m === null ? null : potIfCorrect(state.pot, m, state.config) }
  }
  return { higher: one(probs.higher), lower: one(probs.lower) }
}

export function guess(state: GameState, direction: Direction, draw: DrawFn = defaultDraw): Step {
  assertPlaying(state)
  const offer = quote(state)[direction]
  if (offer.potIfCorrect === null) throw new Error(`"${direction}" cannot win from ${state.current.rating}`)

  const index = draw(state)
  const revealed = state.shelf[index]
  if (!revealed) throw new Error(`draw returned invalid shelf index ${index}`)

  const card: Card = { product: revealed, rating: revealed.rating }
  const outcome =
    revealed.rating === state.current.rating
      ? 'tie'
      : (revealed.rating > state.current.rating) === (direction === 'higher')
        ? 'correct'
        : 'wrong'

  const pot = outcome === 'correct' ? offer.potIfCorrect : state.pot
  const correct = state.correct + (outcome === 'correct' ? 1 : 0)
  const history = [...state.history, card]
  const shelf = state.shelf.filter((_, i) => i !== index)
  const guessesUsed = history.length - 1

  const status: GameStatus =
    outcome === 'wrong'
      ? 'bust'
      : correct >= state.config.maxCorrect
        ? 'perfect'
        : guessesUsed >= state.config.maxCorrect || shelf.length === 0
          ? 'cashedOut'
          : 'playing'

  const next: GameState = { ...state, current: card, shelf, history, pot, correct, status }
  const events: GameEvent[] = [
    { type: 'guess_made', direction, outcome, revealed, potBefore: state.pot, potAfter: pot },
  ]
  if (status !== 'playing') events.push({ type: 'game_ended', reason: status, payout: payout(next) })
  return { state: next, events }
}

export function cashOut(state: GameState): Step {
  assertPlaying(state)
  const next: GameState = { ...state, status: 'cashedOut' }
  return { state: next, events: [{ type: 'game_ended', reason: 'cashedOut', payout: next.pot }] }
}

/** Grains the member takes home: the pot if they cashed out or ran the table, 0 if bust or still playing. */
export function payout(state: GameState): number {
  return state.status === 'cashedOut' || state.status === 'perfect' ? state.pot : 0
}

/** True when the pot is at the cap: the member can only cash out. */
export function isPotCapped(state: GameState): boolean {
  return state.pot >= state.config.maxPot
}

function assertPlaying(state: GameState): void {
  if (state.status !== 'playing') throw new Error(`game is over (${state.status})`)
}
