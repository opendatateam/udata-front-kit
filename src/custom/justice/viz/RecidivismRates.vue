<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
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
  fetchResourceRows,
  normalizeLabel,
  valuesByKeyAndYear,
  yearsOf,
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

const years = computed(() => yearsOf(rows.value, 'annee'))

// rate per "status|nature" then per year; unknown statuses are skipped
const rates = computed(() =>
  valuesByKeyAndYear(rows.value, {
    year: 'annee',
    value: 'pourcentage_personnes',
    key: (row) => {
      const status = STATUS_LABELS[normalizeLabel(String(row.statut_recidive))]
      return status ? `${status}|${row.nature_infraction}` : undefined
    }
  })
)

const series = computed<ChartSeries[]>(() =>
  SERIES.map(({ status, nature, color }) => ({
    label: `${status} – ${nature.toLowerCase()}`,
    color,
    kind: 'line',
    data: years.value.map(
      (year) =>
        rates.value.get(normalizeLabel(`${status}|${nature}`))?.get(year) ??
        null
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
      value-format="percent"
      :x-every="5"
      y-title="Part des personnes condamnées"
      :accessible-label="`Courbes des taux de récidivistes légaux et de réitérants, pour les crimes et les délits, de ${years[0]} à ${years[years.length - 1]}`"
      :height="420"
    />
  </ChartState>
</template>
