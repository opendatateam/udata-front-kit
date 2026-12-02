<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  ORANGE,
  PURPLE,
  RED,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

// a measure keeps its color whichever jurisdiction shows it
const ALL_COLUMNS = [
  { column: 'delai_total', label: 'Ensemble des affaires', color: BLUE },
  { column: 'delai_fond', label: 'Affaires au fond', color: PURPLE },
  { column: 'delai_refere', label: 'Référé', color: RED },
  // FIXME: meaning of `delai_defere` to confirm with the producer
  { column: 'delai_defere', label: 'Déféré', color: ORANGE }
]

// shared by the jurisdictions publishing `annee;delai_total;delai_fond;delai_…`
const props = defineProps<{
  resourceId: string
  // jurisdiction name, for the accessible label
  jurisdiction: string
  // one line per column, in that order
  columns: string[]
}>()

const COLUMNS = props.columns
  .map((column) => ALL_COLUMNS.find((item) => item.column === column))
  .filter((item) => item !== undefined)

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'annee'))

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
