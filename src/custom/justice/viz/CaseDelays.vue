<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  ORANGE,
  PURPLE,
  RED,
  TEAL,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  normalizeLabel,
  valuesByKeyAndYear,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

type Measure = {
  // wide files: the measure's column
  column?: string
  // long files: the measure's `affaire_type` value
  type?: string
  label: string
  color: string
}

// a measure keeps its color whichever jurisdiction shows it
const ALL_MEASURES: Measure[] = [
  {
    column: 'delai_total',
    type: 'Ensemble',
    label: 'Ensemble des affaires',
    color: BLUE
  },
  {
    column: 'delai_fond',
    type: 'Au fond',
    label: 'Affaires au fond',
    color: PURPLE
  },
  { column: 'delai_refere', type: 'Référés', label: 'Référé', color: RED },
  // FIXME: meaning of `delai_defere` to confirm with the producer
  { column: 'delai_defere', label: 'Déféré', color: ORANGE },
  { type: 'Autres procédures', label: 'Autres procédures', color: TEAL }
]

// shared by the jurisdictions publishing `annee;delai_total;delai_fond;delai_…` (columns) or `annee;affaire_type;delai_moyen_mois` (types)
const props = defineProps<{
  resourceId: string
  // jurisdiction name, for the accessible label
  jurisdiction: string
  // one line per column, in that order
  columns?: string[]
  // one line per `affaire_type`, in that order, read from `valueColumn`
  types?: string[]
  valueColumn?: string
}>()

const MEASURES = props.types
  ? props.types.map((type) => ALL_MEASURES.find((item) => item.type === type))
  : (props.columns ?? []).map((column) =>
      ALL_MEASURES.find((item) => item.column === column)
    )

const rows = ref<TabularRow[]>([])

// long files may hold years without delays (counts only), left off the axis
const years = computed(() => {
  const valueColumn = props.valueColumn
  return yearsOf(
    valueColumn
      ? rows.value.filter((row) => asNumber(row[valueColumn]) !== null)
      : rows.value,
    'annee'
  )
})

// long files: value per type and year
const byType = computed(() =>
  props.valueColumn
    ? valuesByKeyAndYear(rows.value, {
        year: 'annee',
        value: props.valueColumn,
        key: (row) => String(row.affaire_type)
      })
    : undefined
)

const valueOf = (measure: Measure, year: number) =>
  measure.type && byType.value
    ? (byType.value.get(normalizeLabel(measure.type))?.get(year) ?? null)
    : asNumber(
        rows.value.find((row) => Number(row.annee) === year)?.[
          measure.column ?? ''
        ]
      )

const series = computed<ChartSeries[]>(() =>
  MEASURES.filter((item) => item !== undefined).map((measure) => ({
    label: measure.label,
    color: measure.color,
    kind: 'line',
    data: years.value.map((year) => valueOf(measure, year))
  }))
)

const { loading, error } = useSectionLoader(async () => {
  rows.value = await fetchResourceRows(props.resourceId)
})
</script>

<template>
  <ChartState :loading="loading" :error="error">
    <TimeSeriesChart
      :labels="years.map(String)"
      :series="series"
      value-format="month"
      y-title="Durée moyenne en mois"
      :accessible-label="`Courbes des délais moyens de procédure ${jurisdiction}, en mois, de ${years[0]} à ${years[years.length - 1]}`"
      :height="420"
    />
  </ChartState>
</template>
