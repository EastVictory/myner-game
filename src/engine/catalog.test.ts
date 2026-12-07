import { describe, expect, it } from 'vitest'
import { LEAD_IN_PRODUCT, PRODUCTS } from './catalog'

const tenths = (r: number) => Math.round(r * 10)

describe('catalog', () => {
  it('has at least 20 products', () => {
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(20)
  })

  it('ids are unique', () => {
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length)
  })

  it('ratings are unique', () => {
    expect(new Set(PRODUCTS.map((p) => p.rating)).size).toBe(PRODUCTS.length)
  })

  it('ratings are within 1.1–4.9 with one decimal', () => {
    for (const p of PRODUCTS) {
      expect(p.rating).toBeGreaterThanOrEqual(1.1)
      expect(p.rating).toBeLessThanOrEqual(4.9)
      expect(Math.abs(tenths(p.rating) - p.rating * 10)).toBeLessThan(1e-9)
    }
  })

  it('no rating ends in .0 or .5, so it can never tie a member half-step rating', () => {
    for (const p of PRODUCTS) expect(tenths(p.rating) % 5).not.toBe(0)
  })

  it('lead-in product is not on the shelf', () => {
    expect(PRODUCTS.some((p) => p.id === LEAD_IN_PRODUCT.id)).toBe(false)
  })
})
