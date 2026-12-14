import { inject, type InjectionKey } from 'vue'

// provided by VizCard, fills its title's `{annee}`
export const CARD_TITLE_YEAR: InjectionKey<(year: number) => void> =
  Symbol('cardTitleYear')

// for charts showing a single date, to put that year in their card's title
export function useCardTitleYear(): (year: number) => void {
  return inject(CARD_TITLE_YEAR, () => {})
}

// fills `{annee}`, left out until the year is known
export function fillTitleYear(title: string, year?: number): string {
  return year
    ? title.replace('{annee}', String(year))
    : title.replace(' {annee}', '')
}
