<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  PURPLE,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

// shared by the jurisdictions publishing `annee;affaires_nouvelles;affaires_terminees`
const props = defineProps<{
  resourceId: string
  // jurisdiction name, for the accessible label
  jurisdiction: string
  // first year shown, all years when omitted
  fromYear?: number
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
  }
])

const { loading, error } = useSectionLoader(async () => {
  rows.value = await fetchResourceRows(
    props.resourceId,
    props.fromYear ? { column: 'annee', from: props.fromYear } : undefined
  )
})
</script>

<template>
  <ChartState :loading="loading" :error="error">
    <TimeSeriesChart
      :labels="years.map(String)"
      :series="series"
      :x-every="years.length > 10 ? 5 : 0"
      y-title="Nombre d'affaires"
      :accessible-label="`Histogramme des affaires nouvelles et terminées ${jurisdiction}, de ${years[0]} à ${years[years.length - 1]}`"
      :height="420"
    />
  </ChartState>
</template>
