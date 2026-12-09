<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  PALETTE,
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

const years = computed(() => yearsOf(rows.value, 'annee'))

// detail rows are added up per sentence type
const totals = computed(() =>
  valuesByKeyAndYear(rows.value, {
    year: 'annee',
    value: 'condamnations',
    key: (row) => String(row.nature_peine)
  })
)

const series = computed<ChartSeries[]>(() =>
  SENTENCE_TYPES.map((type, index) => ({
    label: type,
    color: PALETTE[index],
    // an empty cell means the sentence didn't exist that year, so it counts as 0
    data: years.value.map((year) => {
      const perYear = totals.value.get(normalizeLabel(type))
      // a missing type stays empty so the total is flagged incomplete; a missing year is a structural 0
      return perYear ? (perYear.get(year) ?? 0) : null
    })
  }))
)

const { loading, error } = useSectionLoader(async () => {
  rows.value = await fetchResourceRows(props.resourceId, {
    column: 'annee',
    from: FIRST_YEAR
  })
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
      y-title="Nombre de condamnations"
      :accessible-label="`Histogramme empilé des condamnations par nature de peine, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
