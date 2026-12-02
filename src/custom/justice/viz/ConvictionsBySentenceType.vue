<script lang="ts" setup>
import { computed, ref } from 'vue'

import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import { PALETTE, type ChartSeries } from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  type TabularRow
} from '@/custom/justice/utils/tabular'

const props = defineProps<{
  resourceId: string
}>()

// stacking order, largest first so they sit at the bottom
const SENTENCE_TYPES = [
  "Peine d'emprisonnement",
  "Peine d'amende",
  'Peine de substitution',
  'Mesure et sanction éducative',
  'Dispense de peine',
  'Réclusion criminelle',
  'Contrainte pénale',
  'DDSE'
]

// geographic coverage changes in 2018 (France entière until 2017, France hors COM since), so earlier years aren't comparable
const FIRST_YEAR = 2018

const rows = ref<TabularRow[]>([])

const years = computed(() =>
  [...new Set(rows.value.map((row) => Number(row.annee)))]
    .filter((year) => year >= FIRST_YEAR)
    .sort((a, b) => a - b)
)

// sums detail rows per year and sentence type; an empty cell means the sentence didn't exist that year, so it counts as 0
const totals = computed(() => {
  const byType = new Map<string, Map<number, number>>()
  for (const row of rows.value) {
    const type = String(row.nature_peine)
    const year = Number(row.annee)
    const perYear = byType.get(type) ?? new Map<number, number>()
    perYear.set(
      year,
      (perYear.get(year) ?? 0) + (asNumber(row.condamnations) ?? 0)
    )
    byType.set(type, perYear)
  }
  return byType
})

const series = computed<ChartSeries[]>(() =>
  SENTENCE_TYPES.map((type, index) => ({
    label: type,
    color: PALETTE[index],
    data: years.value.map((year) => totals.value.get(type)?.get(year) ?? 0)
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
    stacked
    stack-total
    y-title="Nombre de condamnations"
    :accessible-label="`Histogramme empilé des condamnations par nature de peine, de ${years[0]} à ${years[years.length - 1]}`"
    :height="420"
  />
</template>
