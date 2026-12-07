import { useCallback, useEffect, useRef, useState } from 'react'
import {
  cashOut as engineCashOut,
  createGame,
  defaultDraw,
  guess as engineGuess,
  type Direction,
  type DrawFn,
  type GameEvent,
  type GameState,
  type Step,
} from '../engine'

/**
 * Inputs stay locked at least this long after a guess, even when the reveal animation is
 * instant (reduced motion), so a fast double tap can never place two guesses.
 */
export const MIN_INPUT_LOCK_MS = 300

export type GuessEvent = Extract<GameEvent, { type: 'guess_made' }>

/** A scripted dev action: a guess (direction may depend on the state it is played from) with a forced draw, or a cash out. */
export type ScriptStep = { direction: Direction | ((state: GameState) => Direction); draw: DrawFn } | 'cashOut'

export interface UseGame {
  state: GameState | null
  events: GameEvent[]
  /** True while the last revealed card is animating in; inputs are ignored. */
  revealing: boolean
  lastGuess: GuessEvent | null
  start(memberRating: number): void
  guess(direction: Direction): void
  cashOut(): void
  setDraw(draw: DrawFn): void
  /** Dev only: run several engine actions at once (still through the engine, never by editing state). */
  play(steps: ScriptStep[]): void
  restart(seed?: number): void
  seed: number
}

/**
 * Thin React wrapper over the pure engine. Owns the reveal lock: the lock is a ref
 * checked synchronously, so two taps in the same frame can never apply two guesses.
 */
export function useGame(opts: { seed: number; revealMs: number }): UseGame {
  const [seed, setSeed] = useState(opts.seed)
  const [state, setState] = useState<GameState | null>(null)
  const [events, setEvents] = useState<GameEvent[]>([])
  const [revealing, setRevealing] = useState(false)
  const [lastGuess, setLastGuess] = useState<GuessEvent | null>(null)

  const stateRef = useRef<GameState | null>(null)
  const lockRef = useRef(false)
  const drawRef = useRef<DrawFn>(defaultDraw)
  const ratingRef = useRef<number | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  /** Cancels a pending reveal so it cannot unlock a later game early. */
  const clearReveal = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current)
    timerRef.current = null
    lockRef.current = false
  }, [])

  useEffect(() => clearReveal, [clearReveal])

  const commit = useCallback((next: GameState, newEvents: GameEvent[]) => {
    stateRef.current = next
    setState(next)
    setEvents((prev) => [...prev, ...newEvents])
  }, [])

  const begin = useCallback(
    (memberRating: number, gameSeed: number) => {
      ratingRef.current = memberRating
      clearReveal()
      setRevealing(false)
      setLastGuess(null)
      setEvents([])
      const step = createGame({ seed: gameSeed, memberRating })
      commit(step.state, step.events)
    },
    [commit, clearReveal],
  )

  const start = useCallback((memberRating: number) => begin(memberRating, seed), [begin, seed])

  const restart = useCallback(
    (nextSeed?: number) => {
      const s = nextSeed ?? seed
      setSeed(s)
      if (ratingRef.current !== null) begin(ratingRef.current, s)
    },
    [begin, seed],
  )

  const guess = useCallback(
    (direction: Direction) => {
      const current = stateRef.current
      if (lockRef.current || !current || current.status !== 'playing') return
      let step
      try {
        step = engineGuess(current, direction, drawRef.current)
      } catch {
        return // e.g. a direction that cannot win; the button is disabled anyway
      }
      lockRef.current = true
      setRevealing(true)
      setLastGuess(step.events[0] as GuessEvent)
      commit(step.state, step.events)
      timerRef.current = setTimeout(() => {
        timerRef.current = null
        lockRef.current = false
        setRevealing(false)
      }, Math.max(opts.revealMs, MIN_INPUT_LOCK_MS))
    },
    [commit, opts.revealMs],
  )

  const cashOut = useCallback(() => {
    const current = stateRef.current
    if (lockRef.current || !current || current.status !== 'playing') return
    const step = engineCashOut(current)
    commit(step.state, step.events)
  }, [commit])

  const play = useCallback(
    (steps: ScriptStep[]) => {
      const initial = stateRef.current
      if (!initial) return
      let current: GameState = initial
      const newEvents: GameEvent[] = []
      let last: GuessEvent | null = null
      for (const step of steps) {
        if (current.status !== 'playing') break
        let result: Step
        try {
          result =
            step === 'cashOut'
              ? engineCashOut(current)
              : engineGuess(current, typeof step.direction === 'function' ? step.direction(current) : step.direction, step.draw)
        } catch {
          break // e.g. the pot hit the cap; stop the script where the engine says no
        }
        current = result.state
        newEvents.push(...result.events)
        const guessed = result.events.find((e): e is GuessEvent => e.type === 'guess_made')
        if (guessed) last = guessed
      }
      clearReveal()
      setRevealing(false)
      setLastGuess(last)
      commit(current, newEvents)
    },
    [commit, clearReveal],
  )

  const setDraw = useCallback((draw: DrawFn) => {
    drawRef.current = draw
  }, [])

  return { state, events, revealing, lastGuess, start, guess, cashOut, setDraw, play, restart, seed }
}
