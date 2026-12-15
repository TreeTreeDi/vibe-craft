import rawCatalog from '../../public/styles/catalog.json'

export type StyleCategory = 'all' | 'editorial' | 'technical' | '3d'

export interface PaletteSwatch {
  hex: string
  role: string
}

export interface StyleSpecimen {
  label: string
  src: string
}

export interface DesignStyleItem {
  id: string
  number: string
  name: string
  englishName: string
  category: Exclude<StyleCategory, 'all'>
  tagline: string
  intro: string
  bestFor: string
  palette: PaletteSwatch[]
  principles: string[]
  promptRecipe: string
  specimens: StyleSpecimen[]
}

/**
 * Single Source of Truth for the Style Gallery & Agent Style Dictionary.
 * Edit public/styles/catalog.json to add or refine visual styles.
 */
export const DESIGN_STYLES: DesignStyleItem[] = rawCatalog as DesignStyleItem[]
