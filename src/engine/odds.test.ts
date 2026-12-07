import { describe, expect, it } from 'vitest'
import { REWARD_CONFIG as cfg } from './config'
import { multiplier, potIfCorrect, probabilities } from './odds'
import type { Product } from './types'

const shelf: Product[] = [1.2, 2.3, 3.1, 4.4].map((rating, i) => ({ id: `p${i}`, name: `P${i}`, icon: '', rating }))

describe('REWARD_CONFIG', () => {
  it('matches the spec values', () => {
    expect(cfg).toEqual({
      basePot: 50,
      maxCorrect: 5,
      targetStepReturn: 1.05,
      maxMultiplier: 8,
      maxPot: 1000,
      budgetMaxExpectedPayout: 75,
    })
  })
})

describe('probabilities', () => {
  it('splits the remaining shelf around the current rating', () => {
    expect(probabilities(3.0, shelf)).toEqual({ higher: 0.5, lower: 0.5, tie: 0 })
  })

  it('nothing is higher than 5.0', () => {
    expect(probabilities(5.0, shelf)).toEqual({ higher: 0, lower: 1, tie: 0 })
  })

  it('counts equal ratings as a tie', () => {
    expect(probabilities(3.1, shelf).tie).toBe(0.25)
  })
})

describe('multiplier', () => {
  it('pays targetStepReturn / p', () => {
    expect(multiplier(0.5, 0, cfg)).toBeCloseTo(2.1)
  })

  it('a certain guess pays exactly the step return, no floor', () => {
    expect(multiplier(1, 0, cfg)).toBeCloseTo(1.05)
  })

  it('is capped at maxMultiplier', () => {
    expect(multiplier(0.1, 0, cfg)).toBe(8)
  })

  it('is null when the guess cannot win', () => {
    expect(multiplier(0, 0, cfg)).toBeNull()
  })

  it('expected value never exceeds targetStepReturn', () => {
    for (let i = 1; i <= 100; i++) {
      const p = i / 100
      expect(p * multiplier(p, 0, cfg)!).toBeLessThanOrEqual(1.05 + 1e-9)
    }
  })
})

describe('potIfCorrect', () => {
  it('rounds pot × multiplier to whole grains', () => {
    expect(potIfCorrect(50, 2.1, cfg)).toBe(105)
  })

  it('a correct guess always adds at least one grain', () => {
    expect(potIfCorrect(5, 1.05, cfg)).toBe(6)
  })

  it('never exceeds maxPot', () => {
    expect(potIfCorrect(990, 2, cfg)).toBe(1000)
  })
})
