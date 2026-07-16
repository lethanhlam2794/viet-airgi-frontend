import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import prettier from 'prettier'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SOURCE_DIR = path.resolve(__dirname, '../mockdata/storefront')
const OUTPUT_PATH = path.resolve(
  __dirname,
  '../src/components/features/home-page/data/storefront-mock.generated.ts',
)
const CHECK_MODE = process.argv.includes('--check')

const sourceFiles = {
  categories: 'categories.json',
  genres: 'genres.json',
  sellers: 'sellers.json',
  products: 'products.json',
  homeSections: 'home-sections.json',
  banners: 'banners.json',
}

function readJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, filename), 'utf8'))
}

function uniqueIds(records, label) {
  const ids = records.map((record) => record.id)
  if (new Set(ids).size !== ids.length) {
    throw new Error(`${label} contains duplicate ids`)
  }
  return new Set(ids)
}

function validate(data) {
  const categoryIds = uniqueIds(data.categories, 'categories')
  const genreIds = uniqueIds(data.genres, 'genres')
  const sellerIds = uniqueIds(data.sellers, 'sellers')
  const productIds = uniqueIds(data.products, 'products')
  const genresById = new Map(data.genres.map((genre) => [genre.id, genre]))

  if (data.categories.length !== 12) {
    throw new Error(`Expected 12 categories, got ${data.categories.length}`)
  }
  if (data.genres.length !== 36) {
    throw new Error(`Expected 36 genres, got ${data.genres.length}`)
  }
  const skus = new Set()
  const slugs = new Set()
  const activeProductIds = new Set()
  const activeGenres = data.genres.filter((g) => g.isActive)
  const genreProductCounts = new Map(activeGenres.map((g) => [g.id, 0]))
  const genreTitleSets = new Map(activeGenres.map((g) => [g.id, { vi: new Set(), en: new Set(), ja: new Set() }]))
  const genreImageSets = new Map(activeGenres.map((g) => [g.id, new Set()]))

  for (const product of data.products) {
    if (product.status !== 'active') continue

    if (activeProductIds.has(product.id)) {
      throw new Error(`Duplicate active product id: ${product.id}`)
    }
    activeProductIds.add(product.id)

    if (product.sku) {
      if (skus.has(product.sku)) {
        throw new Error(`Duplicate product SKU: ${product.sku}`)
      }
      skus.add(product.sku)
    }

    if (product.slug) {
      if (slugs.has(product.slug)) {
        throw new Error(`Duplicate product slug: ${product.slug}`)
      }
      slugs.add(product.slug)
    }

    const count = genreProductCounts.get(product.genreId)
    if (count !== undefined) {
      genreProductCounts.set(product.genreId, count + 1)

      const titles = genreTitleSets.get(product.genreId)
      const images = genreImageSets.get(product.genreId)

      for (const locale of ['vi', 'en', 'ja']) {
        const normalized = (product.title[locale] ?? '').trim().toLowerCase()
        if (titles[locale].has(normalized)) {
          throw new Error(
            `Duplicate normalized ${locale} title in genre ${product.genreId}: "${product.title[locale]}"`,
          )
        }
        titles[locale].add(normalized)
      }

      if (product.images?.[0]?.url) {
        if (images.has(product.images[0].url)) {
          throw new Error(
            `Duplicate primary image URL in genre ${product.genreId} for product ${product.id}`,
          )
        }
        images.add(product.images[0].url)
      }
    }
  }

  for (const [genreId, count] of genreProductCounts) {
    if (count < 4) {
      throw new Error(
        `Genre ${genreId} has ${count} active product(s), minimum 4 required`,
      )
    }
  }
  if (data.sellers.length !== 6) {
    throw new Error(`Expected 6 sellers, got ${data.sellers.length}`)
  }
  if (data.banners.length !== 3) {
    throw new Error(`Expected 3 banners, got ${data.banners.length}`)
  }

  const genresPerCategory = new Map()
  for (const genre of data.genres) {
    if (!categoryIds.has(genre.categoryId)) {
      throw new Error(`Genre ${genre.id} references unknown category ${genre.categoryId}`)
    }
    if (!genre.isActive) continue
    genresPerCategory.set(genre.categoryId, (genresPerCategory.get(genre.categoryId) ?? 0) + 1)
  }
  for (const [categoryId, count] of genresPerCategory) {
    if (count !== 3) {
      throw new Error(`Category ${categoryId} has ${count} active genres, expected 3`)
    }
  }

  for (const product of data.products) {
    const genre = genresById.get(product.genreId)
    if (!categoryIds.has(product.categoryId)) {
      throw new Error(`Product ${product.id} references unknown category ${product.categoryId}`)
    }
    if (!genre) {
      throw new Error(`Product ${product.id} references unknown genre ${product.genreId}`)
    }
    if (genre.categoryId !== product.categoryId) {
      throw new Error(`Product ${product.id} category and genre do not belong together`)
    }
    if (!sellerIds.has(product.sellerId)) {
      throw new Error(`Product ${product.id} references unknown seller ${product.sellerId}`)
    }
    if (product.inventory.available !== product.inventory.quantity - product.inventory.reserved) {
      throw new Error(`Product ${product.id} has inconsistent inventory`)
    }
    if (product.href !== '#') {
      throw new Error(`Product ${product.id} must use href="#"`)
    }
  }

  function validateSectionProductIds(section, label) {
    for (const productId of section.productIds) {
      if (!productIds.has(productId)) {
        throw new Error(`Section ${label} references unknown product ${productId}`)
      }
    }
    for (const genreId of section.sharedSignals?.genreIds ?? []) {
      if (!genreIds.has(genreId)) {
        throw new Error(`Section ${label} references unknown genre ${genreId}`)
      }
    }
  }

  validateSectionProductIds(data.homeSections.selectedForYou, 'selectedForYou')
  validateSectionProductIds(data.homeSections.recommendedProducts, 'recommendedProducts')
  validateSectionProductIds(data.homeSections.recommendationRail, 'recommendationRail')

  if (data.homeSections.heroBenefits) {
    for (const productId of data.homeSections.heroBenefits.productIds) {
      if (!productIds.has(productId)) {
        throw new Error(`heroBenefits references unknown product ${productId}`)
      }
    }
  }

  if (data.homeSections.showcases) {
    for (const showcase of data.homeSections.showcases) {
      if (showcase.featureProductId && !productIds.has(showcase.featureProductId)) {
        throw new Error(`Showcase ${showcase.id} references unknown feature product ${showcase.featureProductId}`)
      }
      if (showcase.categoryId && !categoryIds.has(showcase.categoryId)) {
        throw new Error(`Showcase ${showcase.id} references unknown category ${showcase.categoryId}`)
      }
      for (const productId of showcase.productIds) {
        if (!productIds.has(productId)) {
          throw new Error(`Showcase ${showcase.id} references unknown product ${productId}`)
        }
      }
    }
  }

  if (data.homeSections.sourcingSolutions) {
    for (const group of data.homeSections.sourcingSolutions) {
      for (const productId of group.productIds) {
        if (!productIds.has(productId)) {
          throw new Error(`sourcingSolutions ${group.id} references unknown product ${productId}`)
        }
      }
    }
  }

  if (data.homeSections.navigation) {
    for (const categoryId of data.homeSections.navigation.mobileCategoryIds) {
      if (!categoryIds.has(categoryId)) {
        throw new Error(`navigation.mobileCategoryIds references unknown category ${categoryId}`)
      }
    }
    for (const categoryId of data.homeSections.navigation.hotCategoryIds) {
      if (!categoryIds.has(categoryId)) {
        throw new Error(`navigation.hotCategoryIds references unknown category ${categoryId}`)
      }
    }
  }
}

function buildOutput(data, sourceHash) {
  const serialize = (value) => JSON.stringify(value, null, 2)

  return `// Generated by scripts/generate-storefront-mocks.mjs
// Source SHA-256: ${sourceHash}
// DO NOT EDIT MANUALLY

import type {
  HomeBannerMock,
  StorefrontCategory,
  StorefrontGenre,
  StorefrontHomeSections,
  StorefrontProduct,
  StorefrontSeller,
} from '@/components/features/home-page/types/home-page'

export const storefrontCategories: StorefrontCategory[] = ${serialize(data.categories)}

export const storefrontGenres: StorefrontGenre[] = ${serialize(data.genres)}

export const storefrontSellers: StorefrontSeller[] = ${serialize(data.sellers)}

export const storefrontProducts: StorefrontProduct[] = ${serialize(data.products)}

export const storefrontHomeSections: StorefrontHomeSections = ${serialize(data.homeSections)}

export const storefrontBanners: HomeBannerMock[] = ${serialize(data.banners)}
`
}

const rawSources = Object.values(sourceFiles).map((filename) =>
  fs.readFileSync(path.join(SOURCE_DIR, filename), 'utf8'),
)
const data = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, filename]) => [key, readJson(filename)]),
)

validate(data)

const sourceHash = crypto.createHash('sha256').update(rawSources.join('\n')).digest('hex')
const prettierConfig = await prettier.resolveConfig(OUTPUT_PATH)
const output = await prettier.format(buildOutput(data, sourceHash), {
  ...prettierConfig,
  filepath: OUTPUT_PATH,
})

if (CHECK_MODE) {
  if (!fs.existsSync(OUTPUT_PATH) || fs.readFileSync(OUTPUT_PATH, 'utf8') !== output) {
    throw new Error('Generated storefront fixture is stale. Run pnpm mock:storefront:generate')
  }
  console.log('Storefront fixture is valid and up to date')
} else {
  fs.writeFileSync(OUTPUT_PATH, output, 'utf8')
  console.log(`Generated ${path.relative(process.cwd(), OUTPUT_PATH)}`)
}
