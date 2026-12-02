import config from '@/config'

export interface ThematiqueSourceConf {
  title: string
  // dataset id or slug, when already published
  dataset?: string
  // resource id within that dataset
  resource?: string
  // key in `vizComponents` (src/custom/justice/viz)
  viz?: string
}

export interface ThematiqueConf {
  slug: string
  title: string
  description: string | null
  sources: ThematiqueSourceConf[]
}

export interface JusticeConf {
  thematiques: ThematiqueConf[]
}

export const justiceConf = config.justice as JusticeConf

export function findThematique(slug: string): ThematiqueConf | undefined {
  return justiceConf.thematiques.find((thematique) => thematique.slug === slug)
}
