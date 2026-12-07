import type { Product, RewardConfig } from './types'

export interface Probabilities {
  higher: number
  lower: number
  tie: number
}

/** Chance that the next card (uniform over the remaining shelf) is higher, lower or equal. */
export function probabilities(currentRating: number, shelf: readonly Product[]): Probabilities {
  if (shelf.length === 0) return { higher: 0, lower: 0, tie: 0 }
  let higher = 0
  let lower = 0
  for (const { rating } of shelf) {
    if (rating > currentRating) higher++
    else if (rating < currentRating) lower++
  }
  const n = shelf.length
  return { higher: higher / n, lower: lower / n, tie: (n - higher - lower) / n }
}

/**
 * Pot multiplier for a correct guess with win probability `p` and tie probability `tie`.
 * Chosen so the guess's expected value is targetStepReturn × pot. There is deliberately
 * no minimum: a floor would overpay near-certain guesses. The cap only lowers EV.
 */
export function multiplier(p: number, tie: number, config: RewardConfig): number | null {
  if (p <= 0) return null
  return Math.min((config.targetStepReturn - tie) / p, config.maxMultiplier)
}

/** The pot after a correct guess: whole grains, at least +1, never above maxPot. */
export function potIfCorrect(pot: number, m: number, config: RewardConfig): number {
  return Math.min(config.maxPot, Math.max(pot + 1, Math.round(pot * m)))
}
