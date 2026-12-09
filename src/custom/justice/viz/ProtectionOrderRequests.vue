<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  PURPLE,
  RED,
  useChartHeight,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

const props = defineProps<{
  resourceId: string
}>()

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'annee'))

// one row per year, one column per measure
const valuesOf = (column: string) =>
  years.value.map((year) =>
    asNumber(rows.value.find((row) => Number(row.annee) === year)?.[column])
  )

const series = computed<ChartSeries[]>(() => [
  {
    label: 'Affaires nouvelles',
    color: BLUE,
    data: valuesOf('affaires_nouvelles')
  },
  {
    label: 'Affaires terminées',
    color: PURPLE,
    data: valuesOf('affaires_terminees')
  },
  {
    label: 'Taux d’acceptation',
    color: RED,
    kind: 'line',
    panel: 'lower',
    data: valuesOf('taux_acceptation')
  }
])

const { loading, error } = useSectionLoader(async () => {
  rows.value = await fetchResourceRows(props.resourceId)
})

const chartHeight = useChartHeight()
</script>

<template>
  <ChartState :loading="loading" :error="error">
    <TimeSeriesChart
      :labels="years.map(String)"
      :series="series"
      y-title="Nombre d'affaires"
      lower-title="Taux d'acceptation"
      lower-format="percent"
      :accessible-label="`Histogramme des demandes d'ordonnance de protection nouvelles et terminées, et courbe du taux d'acceptation, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
