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
const OUTCOMES = [
  { label: 'Acceptation totale ou partielle', color: BLUE },
  { label: 'Rejet', color: RED },
  { label: 'Autres fins', color: PURPLE }
]

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'annee'))

// completed cases per outcome then per year
const counts = computed(() =>
  valuesByKeyAndYear(rows.value, {
    year: 'annee',
    value: 'affaires_terminees',
    key: (row) => String(row.type_issue)
  })
)

const series = computed<ChartSeries[]>(() =>
  OUTCOMES.map(({ label, color }) => ({
    label,
    color,
    data: years.value.map(
      (year) => counts.value.get(normalizeLabel(label))?.get(year) ?? null
    )
  }))
)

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
      stacked
      stack-total
      y-title="Nombre d'affaires terminées"
      :accessible-label="`Histogramme empilé des demandes d'ordonnance de protection terminées, par issue, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
