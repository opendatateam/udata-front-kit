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

// shared by the files with one row per year and category, stacked with their total (bars or areas), or as lines
const props = withDefaults(
  defineProps<{
    resourceId: string
    // category column, and the value shown
    keyColumn: string
    valueColumn: string
    // year column, an `annee` (2025) or a `date` (2025-12-31)
    yearColumn?: 'annee' | 'date'
    // stacking order, bottom first; `key` is the category as written in the data
    categories: { key: string; color: string }[]
    // one line per category, for categories that don't add up
    lines?: boolean
    // stacked areas instead of stacked bars
    areas?: boolean
    yTitle: string
    // what is shown, for the accessible label (e.g. "des décisions … par mode de décision")
    subject: string
  }>(),
  { yearColumn: 'annee', lines: false, areas: false }
)

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, props.yearColumn))

// values per category then per year
const counts = computed(() =>
  valuesByKeyAndYear(rows.value, {
    year: props.yearColumn,
    value: props.valueColumn,
    key: (row) => String(row[props.keyColumn])
  })
)

const series = computed<ChartSeries[]>(() =>
  props.categories.map(({ key, color }) => ({
    label: key,
    color,
    kind: props.lines ? 'line' : props.areas ? 'area' : undefined,
    data: years.value.map((year) => {
      const perYear = counts.value.get(normalizeLabel(key))
      // lines: a missing year is a gap
      if (props.lines) return perYear?.get(year) ?? null
      // stacks: a missing category stays empty so the total is flagged incomplete; a missing year is a structural 0 (procedure or court not existing yet)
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
      :stacked="!lines"
      :stack-total="!lines"
      :x-every="years.length > 10 ? 5 : 0"
      :y-title="yTitle"
      :accessible-label="`${lines ? 'Courbes' : areas ? 'Aires empilées' : 'Histogramme empilé'} ${subject}, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
