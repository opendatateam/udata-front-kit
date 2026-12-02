<script lang="ts" setup>
import { computed, ref } from 'vue'

import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  ORANGE,
  PURPLE,
  RED,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  type TabularRow
} from '@/custom/justice/utils/tabular'

const props = defineProps<{
  resourceId: string
}>()

// FIXME: the source spells it "Réirérants"; both spellings map to the corrected label
const STATUS_LABELS: Record<string, string> = {
  'Récidivistes légaux': 'Récidivistes légaux',
  Réirérants: 'Réitérants',
  Réitérants: 'Réitérants'
}

const SERIES = [
  { status: 'Récidivistes légaux', nature: 'Crimes', color: BLUE },
  { status: 'Récidivistes légaux', nature: 'Délits', color: PURPLE },
  { status: 'Réitérants', nature: 'Crimes', color: RED },
  { status: 'Réitérants', nature: 'Délits', color: ORANGE }
]

const rows = ref<TabularRow[]>([])

const years = computed(() =>
  [...new Set(rows.value.map((row) => Number(row.annee)))].sort((a, b) => a - b)
)

// rate per "status|nature" then per year
const rates = computed(() => {
  const bySeries = new Map<string, Map<number, number | null>>()
  for (const row of rows.value) {
    const status = STATUS_LABELS[String(row.statut_recidive)]
    if (!status) continue
    const key = `${status}|${row.nature_infraction}`
    const perYear = bySeries.get(key) ?? new Map<number, number | null>()
    perYear.set(Number(row.annee), asNumber(row.pourcentage_personnes))
    bySeries.set(key, perYear)
  }
  return bySeries
})

const series = computed<ChartSeries[]>(() =>
  SERIES.map(({ status, nature, color }) => ({
    label: `${status} – ${nature.toLowerCase()}`,
    color,
    kind: 'line',
    data: years.value.map(
      (year) => rates.value.get(`${status}|${nature}`)?.get(year) ?? null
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
    value-format="percent"
    :x-every="5"
    y-title="Part des personnes condamnées"
    :accessible-label="`Courbes des taux de récidivistes légaux et de réitérants, pour les crimes et les délits, de ${years[0]} à ${years[years.length - 1]}`"
    :height="420"
  />
</template>
