import { describe, expect, it } from 'vitest'
import { summarize } from './summary'

describe('summarize', () => {
  it('adds the review survey, completion bonus and game payout', () => {
    const s = summarize(257)
    expect(s.lines).toEqual([
      { label: 'Review questions (3 × 50)', grains: 150 },
      { label: 'Completion bonus', grains: 100 },
      { label: "Mr. Winks' game", grains: 257 },
    ])
    expect(s.totalGrains).toBe(507)
    expect(s.nuggets).toBe(5.07)
  })

  it('a bust still pays the survey', () => {
    expect(summarize(0)).toMatchObject({ totalGrains: 250, nuggets: 2.5 })
  })
})
