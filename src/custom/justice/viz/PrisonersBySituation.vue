<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  GOLD,
  PURPLE,
  TEAL,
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

// stacking order, bottom first, one color family per situation; together they make up the personnes écrouées
const CATEGORIES = [
  {
    situation: 'Personnes détenues',
    categorie: 'Condamnées',
    label: 'Détenues – condamnées',
    color: BLUE
  },
  {
    situation: 'Personnes détenues',
    categorie: 'Prévenues',
    label: 'Détenues – prévenues (en attente de jugement)',
    color: PURPLE
  },
  {
    situation: 'Personnes condamnées non détenues',
    categorie: 'Sous surveillance électronique',
    label: 'Sous surveillance électronique',
    color: TEAL
  },
  {
    situation: 'Personnes condamnées non détenues',
    categorie: 'Autres',
    label: 'Autres non détenues',
    color: GOLD
  }
]

// figures are yearly from 2009 (2000 and 2005 before), and non-detained figures are empty for 2000
const FIRST_YEAR = 2009

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'date'))

// count per "situation|categorie" then per year
const counts = computed(() =>
  valuesByKeyAndYear(rows.value, {
    year: 'date',
    value: 'personnes',
    key: (row) => `${row.situation_ecrou}|${row.categorie}`
  })
)

const series = computed<ChartSeries[]>(() =>
  CATEGORIES.map(({ situation, categorie, label, color }) => ({
    label,
    color,
    data: years.value.map(
      (year) =>
        counts.value
          .get(normalizeLabel(`${situation}|${categorie}`))
          ?.get(year) ?? null
    )
  }))
)

const { loading, error } = useSectionLoader(async () => {
  rows.value = await fetchResourceRows(props.resourceId, {
    column: 'date',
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
      y-title="Nombre de personnes au 1er janvier"
      :accessible-label="`Histogramme empilé des personnes écrouées au 1er janvier : détenues condamnées ou prévenues, non détenues sous surveillance électronique ou autres, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
