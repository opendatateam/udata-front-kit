<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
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

// shared by the files with one row per year and category, stacked with their total
const props = defineProps<{
  resourceId: string
  // category column, and the value stacked
  keyColumn: string
  valueColumn: string
  // stacking order, bottom first; `key` is the category as written in the data
  categories: { key: string; color: string }[]
  yTitle: string
  // what is stacked, for the accessible label (e.g. "des décisions … par mode de décision")
  subject: string
}>()

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'annee'))

// values per category then per year
const counts = computed(() =>
  valuesByKeyAndYear(rows.value, {
    year: 'annee',
    value: props.valueColumn,
    key: (row) => String(row[props.keyColumn])
  })
)

const series = computed<ChartSeries[]>(() =>
  props.categories.map(({ key, color }) => ({
    label: key,
    color,
    data: years.value.map((year) => {
      const perYear = counts.value.get(normalizeLabel(key))
      // a missing category stays empty so the total is flagged incomplete; a missing year is a structural 0 (procedure or court not existing yet)
      return perYear ? (perYear.get(year) ?? 0) : null
    })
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
      :x-every="years.length > 10 ? 5 : 0"
      :y-title="yTitle"
      :accessible-label="`Histogramme empilé ${subject}, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
