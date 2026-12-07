import { describe, expect, it } from 'vitest'
import { mulberry32, shuffle } from './rng'

const take = (rand: () => number, n: number) => Array.from({ length: n }, rand)

describe('mulberry32', () => {
  it('same seed gives same sequence', () => {
    expect(take(mulberry32(42), 5)).toEqual(take(mulberry32(42), 5))
  })

  it('different seeds differ', () => {
    expect(take(mulberry32(1), 5)).not.toEqual(take(mulberry32(2), 5))
  })

  it('values are in [0,1)', () => {
    const values = take(mulberry32(7), 10_000)
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true)
  })
})

describe('shuffle', () => {
  const items = Array.from({ length: 20 }, (_, i) => i)

  it('is a permutation', () => {
    const out = shuffle(items, mulberry32(3))
    expect([...out].sort((a, b) => a - b)).toEqual(items)
  })

  it('is deterministic for a seed', () => {
    expect(shuffle(items, mulberry32(9))).toEqual(shuffle(items, mulberry32(9)))
  })

  it('actually reorders', () => {
    expect(shuffle(items, mulberry32(9))).not.toEqual(items)
  })

  it('does not mutate input', () => {
    const copy = [...items]
    shuffle(items, mulberry32(5))
    expect(items).toEqual(copy)
  })
})
