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
  fetchResourceRows,
  normalizeLabel,
  valuesByKeyAndYear,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

const props = defineProps<{
  resourceId: string
}>()

// stacking order, bottom first; together they make up the personnes écrouées
const SITUATIONS = [
  { label: 'Personnes détenues', color: BLUE },
  { label: 'Personnes condamnées non détenues', color: PURPLE }
]

// figures are yearly from 2009 (2000 and 2005 before), and non-detained figures are empty for 2000
const FIRST_YEAR = 2009

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'date'))

// categories are added up per situation
const counts = computed(() =>
  valuesByKeyAndYear(rows.value, {
    year: 'date',
    value: 'personnes',
    key: (row) => String(row.situation_ecrou)
  })
)

const series = computed<ChartSeries[]>(() =>
  SITUATIONS.map(({ label, color }) => ({
    label,
    color,
    data: years.value.map(
      (year) => counts.value.get(normalizeLabel(label))?.get(year) ?? null
    )
  }))
)

const { loading, error } = useSectionLoader(async () => {
  rows.value = await fetchResourceRows(props.resourceId, {
    column: 'date',
    from: FIRST_YEAR
  })
})
</script>

<template>
  <ChartState :loading="loading" :error="error">
    <TimeSeriesChart
      :labels="years.map(String)"
      :series="series"
      stacked
      stack-total
      y-title="Nombre de personnes au 1er janvier"
      :accessible-label="`Histogramme empilé des personnes écrouées au 1er janvier, détenues ou non, de ${years[0]} à ${years[years.length - 1]}`"
      :height="420"
    />
  </ChartState>
</template>
