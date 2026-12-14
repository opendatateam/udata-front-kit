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

// shared by the files with two counts per year, as bars side by side or lines (by default `affaires_nouvelles;affaires_terminees`)
const props = withDefaults(
  defineProps<{
    resourceId: string
    // jurisdiction name, for the accessible label
    jurisdiction: string
    // first year shown, all years when omitted
    fromYear?: number
    // year column, an `annee` (2025) or a `date` (2025-12-31)
    yearColumn?: 'annee' | 'date'
    // keeps the rows having this value, for files with one row per year and type
    only?: { column: string; value: string }
    // the two series, in that order
    bars?: [
      { column: string; label: string },
      { column: string; label: string }
    ]
    yTitle?: string
    // lines instead of bars, for long time spans
    lines?: boolean
  }>(),
  {
    fromYear: undefined,
    yearColumn: 'annee',
    only: undefined,
    bars: () => [
      { column: 'affaires_nouvelles', label: 'Affaires nouvelles' },
      { column: 'affaires_terminees', label: 'Affaires terminées' }
    ],
    yTitle: "Nombre d'affaires",
    lines: false
  }
)

const COLORS = [BLUE, PURPLE]

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, props.yearColumn))

// one row per year, one column per measure
const valuesOf = (column: string) =>
  years.value.map((year) =>
    asNumber(
      rows.value.find(
        (row) => String(row[props.yearColumn]).slice(0, 4) === String(year)
      )?.[column]
    )
  )

const series = computed<ChartSeries[]>(() =>
  props.bars.map(({ column, label }, index) => ({
    label,
    color: COLORS[index],
    kind: props.lines ? 'line' : undefined,
    data: valuesOf(column)
  }))
)

const { loading, error } = useSectionLoader(async () => {
  const all = await fetchResourceRows(
    props.resourceId,
    props.fromYear
      ? { column: props.yearColumn, from: props.fromYear }
      : undefined
  )
  // filtered client-side, so charts on the same resource share one request
  const only = props.only
  rows.value = only
    ? all.filter(
        (row) =>
          normalizeLabel(String(row[only.column])) ===
          normalizeLabel(only.value)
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
      :y-title="yTitle"
      :accessible-label="`${lines ? 'Courbes' : 'Histogramme'} des ${bars.map((bar) => bar.label.toLowerCase()).join(' et des ')} ${jurisdiction}, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
