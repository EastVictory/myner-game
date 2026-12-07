export type Direction = 'higher' | 'lower'

export interface Product {
  id: string
  name: string
  /** Display glyph for the product card. */
  icon: string
  /** Average member rating, 1.1–4.9, one decimal, never .0 or .5. */
  rating: number
}

/** A face-up card: the product plus the rating that counts for this round. */
export interface Card {
  product: Product
  rating: number
}

export interface RewardConfig {
  basePot: number
  maxCorrect: number
  targetStepReturn: number
  maxMultiplier: number
  maxPot: number
  budgetMaxExpectedPayout: number
}
