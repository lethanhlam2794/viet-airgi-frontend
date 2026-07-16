import type { GenresMacroGroupConfig } from '@/components/features/genres-page/types/genres-page'

export const GENRES_MACRO_GROUPS: readonly GenresMacroGroupConfig[] = [
  {
    id: 'seeds-grains',
    titleKey: 'macroGroupTitleSeedsGrains',
    categoryIds: ['cat-seeds-seedlings', 'cat-rice-grains'],
    representativeProductId: 'prod-st25-rice-seed-10kg',
    tone: 'tone-green',
  },
  {
    id: 'fruits-specialty',
    titleKey: 'macroGroupTitleFruitsSpecialty',
    categoryIds: ['cat-fruits-vegetables', 'cat-coffee-tea-cocoa'],
    representativeProductId: 'prod-cat-chu-mango-5kg',
    tone: 'tone-orange',
  },
  {
    id: 'spices-industrial',
    titleKey: 'macroGroupTitleSpicesIndustrial',
    categoryIds: ['cat-spices-herbs', 'cat-industrial-crops-nuts'],
    representativeProductId: 'prod-black-pepper-500g',
    tone: 'tone-amber',
  },
  {
    id: 'livestock-aquaculture',
    titleKey: 'macroGroupTitleLivestockAquaculture',
    categoryIds: ['cat-livestock', 'cat-aquaculture'],
    representativeProductId: 'prod-vannamei-shrimp-seed',
    tone: 'tone-blue',
  },
  {
    id: 'supplies-machinery',
    titleKey: 'macroGroupTitleSuppliesMachinery',
    categoryIds: ['cat-fertilizers-nutrition', 'cat-crop-protection', 'cat-agricultural-machinery'],
    representativeProductId: 'prod-centrifugal-water-pump',
    tone: 'tone-slate',
  },
  {
    id: 'processed-produce',
    titleKey: 'macroGroupTitleProcessedProduce',
    categoryIds: ['cat-processed-agriculture'],
    representativeProductId: 'prod-dried-mango-250g',
    tone: 'tone-rose',
  },
]

export const HOT_SEARCH_GENRE_IDS: readonly string[] = [
  'genre-rice-seeds',
  'genre-vegetable-seeds',
  'genre-rice-products',
  'genre-fresh-fruits',
  'genre-fresh-vegetables',
  'genre-coffee-products',
  'genre-tea-products',
  'genre-pepper-products',
  'genre-cinnamon-star-anise',
  'genre-cashew-products',
  'genre-rubber-products',
  'genre-dried-fruits',
  'genre-organic-fertilizers',
  'genre-npk-fertilizers',
  'genre-biopesticides',
  'genre-seafood-products',
  'genre-aquaculture-feed',
  'genre-pumps-irrigation',
  'genre-animal-feed',
  'genre-livestock-care',
]
