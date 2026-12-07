import { describe, expect, it } from 'vitest'
import { parseParams } from './params'

describe('parseParams', () => {
  it('?dev turns on the dev panel', () => {
    expect(parseParams('?dev')).toEqual({ dev: true, seed: null })
  })

  it('?dev=0 keeps it off', () => {
    expect(parseParams('?dev=0').dev).toBe(false)
  })

  it('reads a valid seed', () => {
    expect(parseParams('?seed=123').seed).toBe(123)
  })

  it.each(['?seed=abc', '?seed=-5', '?seed=1.5', '?seed=', '?seed=99999999999', ''])(
    'ignores a bad or missing seed: %s',
    (search) => {
      expect(parseParams(search).seed).toBeNull()
    },
  )
})
