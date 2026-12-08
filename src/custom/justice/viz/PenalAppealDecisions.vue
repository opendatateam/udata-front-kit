<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  GOLD,
  PURPLE,
  TEAL,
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
const FORMATIONS = [
  { label: 'Chambres des appels correctionnels', color: BLUE },
  { label: 'Chambres de l’instruction', color: PURPLE },
  { label: 'Chambres de l’application des peines', color: TEAL },
  { label: 'Cours d’assises d’appel', color: GOLD }
]

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'annee'))

// decisions per formation then per year
const counts = computed(() =>
  valuesByKeyAndYear(rows.value, {
    year: 'annee',
    value: 'decisions',
    key: (row) => String(row.formation)
  })
)

const series = computed<ChartSeries[]>(() =>
  FORMATIONS.map(({ label, color }) => ({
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
</script>

<template>
  <ChartState :loading="loading" :error="error">
    <TimeSeriesChart
      :labels="years.map(String)"
      :series="series"
      stacked
      stack-total
      y-title="Nombre de décisions"
      :accessible-label="`Histogramme empilé des décisions rendues en appel au pénal par formation, de ${years[0]} à ${years[years.length - 1]}`"
      :height="VIZ_HEIGHT"
    />
  </ChartState>
</template>
