import { inject, type InjectionKey } from 'vue'

export const FONT = 'Marianne, arial, sans-serif'

// default height of thématique charts, reserved before they load so the page doesn't shift
export const VIZ_HEIGHT = 420

// provided where charts get another height (e.g. next to a key figure)
export const CHART_HEIGHT: InjectionKey<number> = Symbol('chartHeight')

// height of the charts here: the provided one, VIZ_HEIGHT otherwise
export const useChartHeight = (): number => inject(CHART_HEIGHT, VIZ_HEIGHT)

export const BLUE = '#000091'
export const PURPLE = '#6A6AF4'
export const RED = '#E1000F'
export const TEAL = '#009081'
export const ORANGE = '#E4794A'
export const GOLD = '#B7A73F'
const PLUM = '#A558A0'
const SKY = '#0063CB'

export const PALETTE = [
  BLUE,
  PURPLE,
  RED,
  GOLD,
  TEAL,
  ORANGE,
  PLUM,
  SKY,
  '#417DC4'
]

export const integerFormat = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0
})

export const decimalFormat = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
})

// durations, one decimal at most, e.g. "8,1 mois", "9 mois"
const monthsFormat = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 1
})

export const formatMonths = (value: number) =>
  `${monthsFormat.format(value)} mois`

export const compactFormat = new Intl.NumberFormat('fr-FR', {
  notation: 'compact',
  compactDisplay: 'short',
  maximumFractionDigits: 1
})

export type ChartSeries = {
  label: string
  data: (number | null)[]
  color: string
  // area: a line filled down to the series below, for stacked charts
  kind?: 'bar' | 'line' | 'area'
  // plots the series in a small panel below the main one (`lowerTitle`, `lowerFormat`)
  panel?: 'lower'
}

export type PieSlice = {
  label: string
  value: number
  // HorizontalBars only, defaults to the palette in order
  color?: string
}
