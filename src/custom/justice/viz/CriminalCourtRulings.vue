<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  PURPLE,
  VIZ_HEIGHT,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  fetchResourceRows,
  normalizeLabel,
  valuesByKeyAndYear,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

const props = defineProps<{
  resourceId: string
}>()

// stacking order, bottom first
const COURTS = [
  { label: 'Cour d’assises', color: BLUE },
  { label: 'Cour criminelle départementale', color: PURPLE }
]

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'annee'))

// rulings per court then per year
const counts = computed(() =>
  valuesByKeyAndYear(rows.value, {
    year: 'annee',
    value: 'arrets_prononces',
    key: (row) => String(row.type_cours)
  })
)

const series = computed<ChartSeries[]>(() =>
  COURTS.map(({ label, color }) => ({
    label,
    color,
    data: years.value.map((year) => {
      const perYear = counts.value.get(normalizeLabel(label))
      // a missing court stays empty so the total is flagged incomplete; a missing year is a structural 0 (cours criminelles created in 2019)
      return perYear ? (perYear.get(year) ?? 0) : null
    })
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
      stacked
      stack-total
      y-title="Nombre d'arrêts prononcés"
      :accessible-label="`Histogramme empilé des arrêts prononcés par les cours d’assises et les cours criminelles départementales, de ${years[0]} à ${years[years.length - 1]}`"
      :height="VIZ_HEIGHT"
    />
  </ChartState>
</template>
