import config from '@/config'

export interface ThematiqueSourceConf {
  // `{annee}` is filled by charts calling `useCardTitleYear`
  title: string
  // dataset id or slug, when already published
  dataset?: string
  // resource id within that dataset
  resource?: string
  // key in `vizComponents` (src/custom/justice/viz)
  viz?: string
  // reading notes, in markdown; for now our dev notes on the chart's choices
  notes?: string
}

export interface ThematiqueSectionConf {
  // anchor id, unique within the thématique
  slug: string
  title: string
  description?: string | null
  sources: ThematiqueSourceConf[]
}

// either flat `sources` or titled `sections`, listed in a summary
export interface ThematiqueConf {
  slug: string
  title: string
  description: string | null
  sources?: ThematiqueSourceConf[]
  sections?: ThematiqueSectionConf[]
  // homepage tile pictogram, key in `pictograms` (src/custom/justice/utils/pictograms.ts)
  pictogram?: string
  // short description of the homepage tile, which lists only thématiques having one
  home_description?: string
}

export interface JusticeConf {
  thematiques: ThematiqueConf[]
}

export const justiceConf = config.justice as JusticeConf

export function findThematique(slug: string): ThematiqueConf | undefined {
  return justiceConf.thematiques.find((thematique) => thematique.slug === slug)
}

// every source of a thématique, sections flattened in order
export function thematiqueSources(
  thematique: ThematiqueConf
): ThematiqueSourceConf[] {
  return [
    ...(thematique.sources ?? []),
    ...(thematique.sections ?? []).flatMap((section) => section.sources)
  ]
}
