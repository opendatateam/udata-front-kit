<script lang="ts" setup>
import { computed, ref } from 'vue'

import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  PURPLE,
  RED,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

const COLORS = [BLUE, PURPLE, RED]

// shared by the jurisdictions publishing `annee;delai_total;delai_fond;delai_…`
const props = defineProps<{
  resourceId: string
  // jurisdiction name, for the accessible label
  jurisdiction: string
  // one line per column, in that order
  columns: { column: string; label: string }[]
}>()

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'annee'))

// one row per year, one column per measure
const series = computed<ChartSeries[]>(() =>
  props.columns.map(({ column, label }, index) => ({
    label,
    color: COLORS[index % COLORS.length],
    kind: 'line',
    data: years.value.map((year) =>
      asNumber(rows.value.find((row) => Number(row.annee) === year)?.[column])
    )
  }))
)

const { loading, error } = useSectionLoader(async () => {
  rows.value = await fetchResourceRows(props.resourceId)
})
</script>

<template>
  <p v-if="loading" class="fr-text--sm fr-mb-0">Préparation du graphique…</p>
  <p v-else-if="error" class="fr-text--sm fr-mb-0">
    Les données n’ont pas pu être chargées.
  </p>
  <TimeSeriesChart
    v-else
    :labels="years.map(String)"
    :series="series"
    value-format="month"
    y-title="Durée moyenne en mois"
    :accessible-label="`Courbes des délais moyens de procédure ${jurisdiction}, en mois, de ${years[0]} à ${years[years.length - 1]}`"
    :height="420"
  />
</template>
