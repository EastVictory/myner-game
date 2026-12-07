import { describe, expect, it } from 'vitest'
import { LEAD_IN_PRODUCT, PRODUCTS } from './catalog'
import { forceDraw } from './draw'
import { cashOut, createGame, guess, payout, quote } from './game'
import type { GameEvent, GameState } from './game'
import type { Direction, Product } from './types'

const start = (memberRating = 3.5, seed = 1) => createGame({ seed, memberRating }).state

/** Guess `direction` with the next card forced to match, i.e. a guaranteed correct guess. */
const win = (s: GameState, direction: Direction) => guess(s, direction, forceDraw(direction))

describe('createGame', () => {
  it("first card is the member's rating on Cactus Cola", () => {
    const s = start(4)
    expect(s.current).toEqual({ product: LEAD_IN_PRODUCT, rating: 4 })
    expect(s.history).toEqual([s.current])
  })

  it('pot starts at 50 and the game is playing', () => {
    const s = start()
    expect(s.pot).toBe(50)
    expect(s.status).toBe('playing')
    expect(s.correct).toBe(0)
  })

  it('emits game_started', () => {
    expect(createGame({ seed: 9, memberRating: 3 }).events).toEqual([
      { type: 'game_started', seed: 9, memberRating: 3, pot: 50 },
    ])
  })

  it('shelf is the whole catalog, shuffled by the seed', () => {
    const a = start(3, 1).shelf
    expect([...a].map((p) => p.id).sort()).toEqual(PRODUCTS.map((p) => p.id).sort())
    expect(start(3, 1).shelf).toEqual(a)
    expect(start(3, 2).shelf).not.toEqual(a)
  })
})

describe('guess', () => {
  it('same seed and actions reproduce identical state', () => {
    const run = () => {
      let s = start(3.5, 42)
      s = guess(s, 'lower').state
      if (s.status === 'playing') s = guess(s, 'higher').state
      return s
    }
    expect(run()).toEqual(run())
  })

  it('correct guess grows the pot to the quoted value', () => {
    const s = start(3.5)
    const next = win(s, 'higher')
    expect(next.state.pot).toBe(quote(s).higher.potIfCorrect)
    expect(next.state.correct).toBe(1)
    expect(next.events[0]).toMatchObject({ type: 'guess_made', direction: 'higher', outcome: 'correct', potBefore: 50 })
  })

  it('revealed card becomes current and leaves the shelf', () => {
    const s = start(3.5)
    const next = win(s, 'lower').state
    expect(next.current.rating).toBeLessThan(3.5)
    expect(next.current.rating).toBe(next.current.product.rating)
    expect(next.shelf).toHaveLength(s.shelf.length - 1)
    expect(next.shelf).not.toContainEqual(next.current.product)
    expect(next.history).toHaveLength(2)
  })

  it('wrong guess busts with payout 0', () => {
    const { state, events } = guess(start(3.5), 'higher', forceDraw('lower'))
    expect(state.status).toBe('bust')
    expect(payout(state)).toBe(0)
    expect(events.at(-1)).toEqual({ type: 'game_ended', reason: 'bust', payout: 0 })
  })

  it('five correct guesses end as a perfect run that pays the pot', () => {
    let s = start(3.5)
    let events: GameEvent[] = []
    // Take the likelier side each time, so the pot stays under the cap.
    const likelier = (st: GameState): Direction => {
      const q = quote(st)
      return q.higher.probability >= q.lower.probability ? 'higher' : 'lower'
    }
    for (let i = 0; i < 5; i++) ({ state: s, events } = win(s, likelier(s)))
    expect(s.status).toBe('perfect')
    expect(s.correct).toBe(5)
    expect(payout(s)).toBe(s.pot)
    expect(events.at(-1)).toEqual({ type: 'game_ended', reason: 'perfect', payout: s.pot })
  })

  it('member rating 5.0: higher is unavailable and lower pays ×1.05', () => {
    const s = start(5)
    const q = quote(s)
    expect(q.higher.multiplier).toBeNull()
    expect(q.higher.potIfCorrect).toBeNull()
    expect(() => guess(s, 'higher')).toThrow()
    expect(q.lower.probability).toBe(1)
    expect(q.lower.multiplier).toBeCloseTo(1.05)
    expect(q.lower.potIfCorrect).toBe(53)
  })

  it('member rating 1.0: lower is unavailable', () => {
    expect(quote(start(1)).lower.multiplier).toBeNull()
  })

  it('tie leaves the pot unchanged but uses a guess', () => {
    const twin: Product = { id: 'twin', name: 'Twin', icon: '', rating: 3.5 }
    const catalog = [...PRODUCTS, twin]
    const s = createGame({ seed: 1, memberRating: 3.5, catalog }).state
    const { state, events } = guess(s, 'higher', forceDraw('tie'))
    expect(state.pot).toBe(50)
    expect(state.correct).toBe(0)
    expect(state.history).toHaveLength(2)
    expect(state.status).toBe('playing')
    expect(events[0]).toMatchObject({ outcome: 'tie', potAfter: 50 })
  })

  it('guess after the game ended throws', () => {
    const busted = guess(start(3.5), 'higher', forceDraw('lower')).state
    expect(() => guess(busted, 'lower')).toThrow()
  })

  it('does not mutate the input state', () => {
    const s = start(3.5)
    const before = structuredClone(s)
    win(s, 'higher')
    guess(s, 'higher', forceDraw('lower'))
    expect(s).toEqual(before)
  })
})

describe('pot cap', () => {
  it('at the cap, guesses are closed so the member cashes out instead', () => {
    const capped: GameState = { ...start(3.5), pot: 1000 }
    const q = quote(capped)
    expect(q.higher.potIfCorrect).toBeNull()
    expect(q.lower.potIfCorrect).toBeNull()
    expect(() => guess(capped, 'lower', forceDraw('lower'))).toThrow()
    expect(payout(cashOut(capped).state)).toBe(1000)
  })
})

describe('cashOut', () => {
  it('keeps the pot', () => {
    const s = win(start(3.5), 'higher').state
    const { state, events } = cashOut(s)
    expect(state.status).toBe('cashedOut')
    expect(payout(state)).toBe(s.pot)
    expect(events).toEqual([{ type: 'game_ended', reason: 'cashedOut', payout: s.pot }])
  })

  it('is allowed before any guess', () => {
    expect(payout(cashOut(start()).state)).toBe(50)
  })

  it('after the game ended throws', () => {
    const done = cashOut(start()).state
    expect(() => cashOut(done)).toThrow()
  })
})

describe('payout', () => {
  it('is 0 while playing', () => {
    expect(payout(start())).toBe(0)
  })
})
