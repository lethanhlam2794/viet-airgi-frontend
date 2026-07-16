import { describe, it, expect } from 'vitest'
import { homeProducts } from '@/components/features/home-page/data/home-products'

const ALLOWED_HOSTS = ['pic.made-in-china.com', 'www.micstatic.com', 'image.made-in-china.com']

describe('homeProducts', () => {
  it('contains exactly 24 items', () => {
    expect(homeProducts).toHaveLength(24)
  })

  it('every item has a unique id from 1 to 24', () => {
    const ids = homeProducts.map((p) => p.id)
    expect(ids).toEqual(Array.from({ length: 24 }, (_, i) => i + 1))
  })

  it('every item href equals "#"', () => {
    for (const product of homeProducts) {
      expect(product.href).toBe('#')
    }
  })

  it('every item has a non-empty title', () => {
    for (const product of homeProducts) {
      expect(product.title).toBeTruthy()
      expect(typeof product.title).toBe('string')
    }
  })

  it('every item has a non-empty image URL', () => {
    for (const product of homeProducts) {
      expect(product.image).toBeTruthy()
      expect(typeof product.image).toBe('string')
    }
  })

  it('every image URL uses an allowed host', () => {
    for (const product of homeProducts) {
      try {
        const url = new URL(product.image)
        expect(ALLOWED_HOSTS).toContain(url.hostname)
      } catch {
        throw new Error(`Invalid image URL: ${product.image}`)
      }
    }
  })

  it('no source destination URL from workspace mockdata exists in the fixture', () => {
    const fixtureText = JSON.stringify(homeProducts)
    expect(fixtureText).not.toContain('made-in-china.com/show/')
    expect(fixtureText).not.toContain('/industry-channels/')
    expect(fixtureText).not.toContain('mei.made-in-china.com')
    expect(fixtureText).not.toContain('custom.made-in-china.com')
    expect(fixtureText).not.toContain('expo.made-in-china.com')
    expect(fixtureText).not.toContain('activity.made-in-china.com')
  })

  it('all 24 titles are unique', () => {
    const titles = homeProducts.map((p) => p.title)
    expect(new Set(titles).size).toBe(24)
  })
})
