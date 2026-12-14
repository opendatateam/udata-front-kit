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
  // short text for readers under the chart, e.g. a definition of a legend term
  caption?: string
  // team notes on the chart's choices, in markdown; shown with `dev_notes`
  notes?: string
  // key figure shown next to the chart: `column`'s value at the latest year, in months (délais)
  figure?: {
    column: string
    label: string
    explanation?: string
  }
}

// a section holds either `sources` or its own `sections` (two levels, both listed in the side menu)
export interface ThematiqueSectionConf {
  // anchor id, unique within the thématique
  slug: string
  // page heading
  title: string
  // shorter label in the side menu, `title` otherwise
  menu_title?: string
  description?: string | null
  sources?: ThematiqueSourceConf[]
  sections?: ThematiqueSectionConf[]
}

// either flat `sources` or `sections`, listed in a side menu
export interface ThematiqueConf {
  slug: string
  title: string
  description: string | null
  sources?: ThematiqueSourceConf[]
  sections?: ThematiqueSectionConf[]
  // tile pictogram, key in `pictograms` (src/custom/justice/utils/pictograms.ts)
  pictogram?: string
  // short description, for the homepage tile and the page's meta description
  short_description?: string
}

export interface JusticeConf {
  thematiques: ThematiqueConf[]
  // institutions carrying the site, linked to their sites; without logo, the DSFR bloc-marque of the header
  carried_by: { name: string; url: string; logo?: string }[]
  // shows the sources' `notes` on their cards
  dev_notes?: boolean
}

export const justiceConf = config.justice as JusticeConf

export function findThematique(slug: string): ThematiqueConf | undefined {
  return justiceConf.thematiques.find((thematique) => thematique.slug === slug)
}
