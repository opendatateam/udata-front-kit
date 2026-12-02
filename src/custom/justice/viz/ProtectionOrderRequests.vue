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
    // FIXME: the source column is spelled "taux_acception"
    label: 'Taux d’acceptation',
    color: RED,
    kind: 'line',
    axis: 'right',
    data: valuesOf('taux_acception')
  }
])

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
    y-title="Nombre d'affaires"
    right-title="Taux d'acceptation"
    right-format="percent"
    :accessible-label="`Histogramme des demandes d'ordonnance de protection nouvelles et terminées, et courbe du taux d'acceptation, de ${years[0]} à ${years[years.length - 1]}`"
    :height="420"
  />
</template>
