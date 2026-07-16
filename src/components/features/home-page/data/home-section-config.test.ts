import { describe, it, expect } from 'vitest'
import { homeSectionConfig } from '@/components/features/home-page/data/home-section-config'
import { homeProducts } from '@/components/features/home-page/data/home-products'

describe('homeSectionConfig', () => {
  function idsExist(ids: number[]) {
    for (const id of ids) {
      const product = homeProducts.find((p) => p.id === id)
      if (!product) {
        throw new Error(`product id ${id} not found in homeProducts`)
      }
    }
  }

  it('all section IDs resolve to existing products', () => {
    idsExist(homeSectionConfig.heroCategories)
    idsExist(homeSectionConfig.heroBenefits)
    idsExist(homeSectionConfig.recommendations)
    idsExist(homeSectionConfig.trending)
    idsExist(homeSectionConfig.manufacturingShowcase.gridIds)
    idsExist([homeSectionConfig.manufacturingShowcase.featureId])
    idsExist(homeSectionConfig.consumerShowcase.gridIds)
    idsExist([homeSectionConfig.consumerShowcase.featureId])
    idsExist(homeSectionConfig.healthShowcase.gridIds)
    idsExist([homeSectionConfig.healthShowcase.featureId])
    idsExist(homeSectionConfig.industryHubs)
    idsExist(homeSectionConfig.meiAwards)
    idsExist(homeSectionConfig.customize)
    idsExist(homeSectionConfig.smartExpo)
    idsExist(homeSectionConfig.supplier)
    idsExist(homeSectionConfig.tradeShows)
    idsExist(homeSectionConfig.hotItems)
  })

  it('all 24 product IDs are used at least once', () => {
    const allIds = new Set<number>()
    const add = (ids: number[]) => ids.forEach((id) => allIds.add(id))

    add(homeSectionConfig.heroCategories)
    add(homeSectionConfig.heroBenefits)
    add(homeSectionConfig.recommendations)
    add(homeSectionConfig.trending)
    add(homeSectionConfig.manufacturingShowcase.gridIds)
    add([homeSectionConfig.manufacturingShowcase.featureId])
    add(homeSectionConfig.consumerShowcase.gridIds)
    add([homeSectionConfig.consumerShowcase.featureId])
    add(homeSectionConfig.healthShowcase.gridIds)
    add([homeSectionConfig.healthShowcase.featureId])
    add(homeSectionConfig.industryHubs)
    add(homeSectionConfig.meiAwards)
    add(homeSectionConfig.customize)
    add(homeSectionConfig.smartExpo)
    add(homeSectionConfig.supplier)
    add(homeSectionConfig.tradeShows)
    add(homeSectionConfig.hotItems)

    expect(allIds.size).toBe(24)

    for (let i = 1; i <= 24; i++) {
      expect(allIds.has(i)).toBe(true)
    }
  })

  it('trending has exactly 12 items', () => {
    expect(homeSectionConfig.trending).toHaveLength(12)
  })

  it('hotItems uses all 24 records', () => {
    expect(homeSectionConfig.hotItems).toHaveLength(24)
  })

  it('manufacturingShowcase featureId is 22', () => {
    expect(homeSectionConfig.manufacturingShowcase.featureId).toBe(22)
    expect(homeProducts.find((p) => p.id === 22)?.title).toBe(
      'Manufacturing & Processing Machinery',
    )
  })

  it('consumerShowcase featureId is 23', () => {
    expect(homeSectionConfig.consumerShowcase.featureId).toBe(23)
    expect(homeProducts.find((p) => p.id === 23)?.title).toBe(
      'Consumer Electronics & Entertainment',
    )
  })

  it('healthShowcase featureId is 24', () => {
    expect(homeSectionConfig.healthShowcase.featureId).toBe(24)
    expect(homeProducts.find((p) => p.id === 24)?.title).toBe('Health & Medicine')
  })
})
