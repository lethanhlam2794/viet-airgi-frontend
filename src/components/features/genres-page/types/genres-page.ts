export const GENRES_SEMANTIC_TONES = [
  'tone-green',
  'tone-orange',
  'tone-amber',
  'tone-blue',
  'tone-slate',
  'tone-rose',
] as const

export type GenresSemanticTone = (typeof GENRES_SEMANTIC_TONES)[number]

export interface GenresMacroGroupConfig {
  readonly id: string
  readonly titleKey: string
  readonly categoryIds: readonly string[]
  readonly representativeProductId: string
  readonly tone: GenresSemanticTone
}

export interface GenresCategoryViewModel {
  id: string
  name: string
  href: string
  genres: Array<{
    id: string
    name: string
    href: string
  }>
}

export interface GenresMacroGroupViewModel {
  key: string
  titleKey: string
  categories: GenresCategoryViewModel[]
  representativeImage: string
  representativeAlt: string
  tone: GenresSemanticTone
}

export interface GenresHotSearchViewModel {
  id: string
  name: string
  href: string
}

export interface GenresPageViewModel {
  macroGroups: GenresMacroGroupViewModel[]
  hotSearches: GenresHotSearchViewModel[]
}
