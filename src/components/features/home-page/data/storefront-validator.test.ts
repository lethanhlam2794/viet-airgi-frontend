import { describe, expect, it } from 'vitest'
import { validateStorefrontData } from '@/../scripts/storefront-validator.mjs'

import categoriesJson from '@/../mockdata/storefront/categories.json' with { type: 'json' }
import genresJson from '@/../mockdata/storefront/genres.json' with { type: 'json' }
import sellersJson from '@/../mockdata/storefront/sellers.json' with { type: 'json' }
import productsJson from '@/../mockdata/storefront/products.json' with { type: 'json' }
import homeSectionsJson from '@/../mockdata/storefront/home-sections.json' with { type: 'json' }
import bannersJson from '@/../mockdata/storefront/banners.json' with { type: 'json' }

function validData(overrides = {}) {
  return {
    categories: structuredClone(categoriesJson),
    genres: structuredClone(genresJson),
    sellers: structuredClone(sellersJson),
    products: structuredClone(productsJson),
    homeSections: structuredClone(homeSectionsJson),
    banners: structuredClone(bannersJson),
    ...overrides,
  }
}

describe('storefront-validator (negative)', () => {
  it('fails when a genre has fewer than 4 active products', () => {
    const data = validData()
    data.products = data.products.filter((p) => p.genreId !== 'genre-rice-seeds')
    // genre-rice-seeds now has 0 active products
    expect(() => validateStorefrontData(data)).toThrow(
      /genre-rice-seeds has \d+ active product\(s\), minimum 4 required/,
    )
  })

  it('fails on duplicate product id', () => {
    const data = validData()
    const dup = structuredClone(data.products[0])
    dup.sku = 'UNIQUE-SKU-1'
    dup.slug = 'unique-slug-1'
    data.products.push(dup)
    expect(() => validateStorefrontData(data)).toThrow(/contains duplicate ids/)
  })

  it('fails on duplicate SKU across catalog (including inactive)', () => {
    const data = validData()
    const dup = structuredClone(data.products[0])
    dup.id = 'prod-unique-id-9999'
    dup.status = 'inactive'
    // same SKU as original
    data.products.push(dup)
    expect(() => validateStorefrontData(data)).toThrow(/Duplicate product SKU across catalog/)
  })

  it('fails on duplicate slug across catalog (including inactive)', () => {
    const data = validData()
    const dup = structuredClone(data.products[0])
    dup.id = 'prod-unique-id-9998'
    dup.sku = 'UNIQUE-SKU-2'
    dup.status = 'inactive'
    // same slug as original
    data.products.push(dup)
    expect(() => validateStorefrontData(data)).toThrow(/Duplicate product slug across catalog/)
  })

  it('fails on duplicate normalized title within the same genre', () => {
    const data = validData()
    const dup = structuredClone(data.products[0])
    dup.id = 'prod-unique-id-9997'
    dup.sku = 'UNIQUE-SKU-3'
    dup.slug = 'unique-slug-3'
    dup.images[0].url = 'https://example.com/different-img.jpg'
    // same genre + same title
    data.products.push(dup)
    expect(() => validateStorefrontData(data)).toThrow(
      /Duplicate normalized vi title in genre.*ST25/,
    )
  })

  it('fails on duplicate primary image within the same genre', () => {
    const data = validData()
    const dup = structuredClone(data.products[0])
    dup.id = 'prod-unique-id-9996'
    dup.sku = 'UNIQUE-SKU-4'
    dup.slug = 'unique-slug-4'
    dup.title = { vi: 'Khác nhau hoàn toàn', en: 'Completely Different', ja: '完全に異なる' }
    // same genre + same image
    data.products.push(dup)
    expect(() => validateStorefrontData(data)).toThrow(/Duplicate primary image URL in genre/)
  })

  it('fails on product with mismatched category and genre', () => {
    const data = validData()
    const dup = structuredClone(data.products[0])
    dup.id = 'prod-unique-id-9995'
    dup.sku = 'UNIQUE-SKU-5'
    dup.slug = 'unique-slug-5'
    dup.categoryId = 'cat-fertilizers-nutrition'
    // genre-rice-seeds belongs to cat-seeds-seedlings, not cat-fertilizers-nutrition
    data.products.push(dup)
    expect(() => validateStorefrontData(data)).toThrow(/category and genre do not belong together/)
  })

  it('validates referential integrity for inventories', () => {
    const data = validData()
    data.products[0].inventory.available = 999
    expect(() => validateStorefrontData(data)).toThrow(/inconsistent inventory/)
  })

  it('validates that section product references are resolvable', () => {
    const data = validData()
    data.homeSections.recommendedProducts.productIds = ['prod-nonexistent-id']
    expect(() => validateStorefrontData(data)).toThrow(
      /recommendedProducts references unknown product/,
    )
  })

  it('validates that current fixture is valid', () => {
    const data = validData()
    expect(() => validateStorefrontData(data)).not.toThrow()
  })
})
