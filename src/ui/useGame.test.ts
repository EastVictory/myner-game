import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { forceDraw } from '../engine'
import { useGame } from './useGame'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const guesses = (g: ReturnType<typeof useGame>) => (g.state ? g.state.history.length - 1 : -1)

describe('useGame reveal lock', () => {
  it('a restart mid-reveal does not let the old timer unlock the new game early', () => {
    const { result } = renderHook(() => useGame({ seed: 1, revealMs: 1000 }))
    act(() => result.current.start(3.5))
    act(() => result.current.setDraw(forceDraw('lower')))

    act(() => result.current.guess('lower')) // old reveal timer due at t=1000
    act(() => vi.advanceTimersByTime(500))
    act(() => result.current.restart(2)) // new game at t=500
    act(() => result.current.guess('lower')) // new reveal timer due at t=1500
    expect(guesses(result.current)).toBe(1)

    act(() => vi.advanceTimersByTime(600)) // t=1100: only the stale timer has fired
    act(() => result.current.guess('lower'))
    expect(guesses(result.current)).toBe(1) // still locked: the reveal is not over
  })

  it('clears its timer on unmount', () => {
    const { result, unmount } = renderHook(() => useGame({ seed: 1, revealMs: 1000 }))
    act(() => result.current.start(3.5))
    act(() => result.current.guess('lower'))
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
