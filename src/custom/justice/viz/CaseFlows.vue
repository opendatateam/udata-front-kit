<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  PURPLE,
  useChartHeight,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  normalizeLabel,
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
  // keeps the rows of one `affaire_type`, for files with one row per year and type
  affaireType?: string
  // new cases column and label, when they differ from `affaires_nouvelles`
  newCases?: { column: string; label: string }
  // ended cases column and label, when they differ from `affaires_terminees`
  endedCases?: { column: string; label: string }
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
    label: props.newCases?.label ?? 'Affaires nouvelles',
    color: BLUE,
    data: valuesOf(props.newCases?.column ?? 'affaires_nouvelles')
  },
  {
    label: props.endedCases?.label ?? 'Affaires terminées',
    color: PURPLE,
    data: valuesOf(props.endedCases?.column ?? 'affaires_terminees')
  }
])

const { loading, error } = useSectionLoader(async () => {
  const all = await fetchResourceRows(
    props.resourceId,
    props.fromYear ? { column: 'annee', from: props.fromYear } : undefined
  )
  // filtered client-side, so charts on the same resource share one request
  const type = props.affaireType
  rows.value = type
    ? all.filter(
        (row) =>
          normalizeLabel(String(row.affaire_type)) === normalizeLabel(type)
      )
    : all
})

const chartHeight = useChartHeight()
</script>

<template>
  <ChartState :loading="loading" :error="error">
    <TimeSeriesChart
      :labels="years.map(String)"
      :series="series"
      :x-every="years.length > 10 ? 5 : 0"
      y-title="Nombre d'affaires"
      :accessible-label="`Histogramme des ${(newCases?.label ?? 'Affaires nouvelles').toLowerCase()} et des ${(endedCases?.label ?? 'Affaires terminées').toLowerCase()} ${jurisdiction}, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
