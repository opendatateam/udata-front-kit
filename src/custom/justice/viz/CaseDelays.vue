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
  useChartHeight,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  widenRows,
  yearsOf,
  type Row,
  type WidenSpec
} from '@/custom/justice/utils/tabular'

// a measure keeps its color whichever jurisdiction shows it
const ALL_COLUMNS = [
  { column: 'delai_total', label: 'Ensemble des affaires', color: BLUE },
  // files with a single délai
  { column: 'delai_moyen_mois', label: 'Délai moyen', color: BLUE },
  { column: 'delai_fond', label: 'Affaires au fond', color: PURPLE },
  { column: 'delai_refere', label: 'Référé', color: RED },
  { column: 'delai_autres', label: 'Autres procédures', color: TEAL },
  {
    column: 'delai_jugements_penaux',
    label: 'Jugements pénaux',
    color: PURPLE
  },
  { column: 'delai_crpc', label: 'CRPC', color: TEAL },
  {
    column: 'delai_ordonnances_penales',
    label: 'Ordonnances pénales',
    color: ORANGE
  },
  { column: 'delai_cabinet', label: 'En audience de cabinet', color: PURPLE },
  {
    column: 'delai_tribunal_enfants',
    label: 'Au tribunal pour enfants',
    color: ORANGE
  }
]

// shared by the jurisdictions publishing `annee;delai_total;delai_fond;delai_…`
const props = defineProps<{
  resourceId: string
  // jurisdiction name, for the accessible label
  jurisdiction: string
  // one line per column, in that order
  columns: string[]
  // long files: turned into the columns above first
  widen?: WidenSpec
}>()

const COLUMNS = props.columns
  .map((column) => ALL_COLUMNS.find((item) => item.column === column))
  .filter((item) => item !== undefined)

const rows = ref<Row[]>([])

// years without any delay (e.g. counts-only years) are left off the axis
const years = computed(() =>
  yearsOf(
    rows.value.filter((row) =>
      COLUMNS.some(({ column }) => asNumber(row[column]) !== null)
    ),
    'annee'
  )
)

// one row per year, one column per measure
const series = computed<ChartSeries[]>(() =>
  COLUMNS.map(({ column, label, color }) => ({
    label,
    color,
    kind: 'line',
    data: years.value.map((year) =>
      asNumber(rows.value.find((row) => Number(row.annee) === year)?.[column])
    )
  }))
)

const { loading, error } = useSectionLoader(async () => {
  const all = await fetchResourceRows(props.resourceId)
  rows.value = props.widen ? widenRows(all, props.widen) : all
})

const chartHeight = useChartHeight()
</script>

<template>
  <ChartState :loading="loading" :error="error">
    <TimeSeriesChart
      :labels="years.map(String)"
      :series="series"
      value-format="month"
      y-title="Durée moyenne en mois"
      :accessible-label="`Courbes des délais moyens de procédure ${jurisdiction}, en mois, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
