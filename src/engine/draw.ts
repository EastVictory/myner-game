import type { GameState } from './game'

/** Picks which remaining shelf card is revealed next, as an index into `state.shelf`. */
export type DrawFn = (state: GameState) => number

/** Production draw: the shelf was shuffled by the seed, so take the top card. */
export const defaultDraw: DrawFn = () => 0

/** Dev/test draw: the first shelf card that is higher / lower / equal to the current card (else the top card). */
export function forceDraw(kind: 'higher' | 'lower' | 'tie'): DrawFn {
  return ({ shelf, current }) => {
    const i = shelf.findIndex((p) =>
      kind === 'higher' ? p.rating > current.rating : kind === 'lower' ? p.rating < current.rating : p.rating === current.rating,
    )
    return i === -1 ? 0 : i
  }
}
