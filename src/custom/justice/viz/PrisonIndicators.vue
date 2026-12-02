<script lang="ts" setup>
import { computed, ref } from 'vue'

import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import { BLUE, RED, type ChartSeries } from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

// counts are bars on the left axis, percentages are lines on the right axis
const ALL_INDICATORS = [
  {
    column: 'places_operationnelles',
    label: 'Places opérationnelles',
    axisTitle: 'Nombre de places au 1er janvier',
    percent: false,
    color: BLUE
  },
  {
    column: 'densite_carcerale',
    label: 'Densité carcérale',
    axisTitle: 'Personnes détenues pour 100 places',
    percent: true,
    color: RED
  },
  {
    column: 'etablissements_penitenciaires',
    label: 'Établissements pénitentiaires',
    axisTitle: 'Nombre d’établissements au 1er janvier',
    percent: false,
    color: BLUE
  }
]

const props = defineProps<{
  resourceId: string
  // columns plotted together, in that order
  indicators: string[]
}>()

const INDICATORS = props.indicators
  .map((column) => ALL_INDICATORS.find((item) => item.column === column))
  .filter((item) => item !== undefined)

const leftTitle = INDICATORS.find((item) => !item.percent)?.axisTitle ?? ''
const rightTitle = INDICATORS.find((item) => item.percent)?.axisTitle

// figures are yearly from 2009 (2000 and 2005 before), same range as the personnes écrouées chart
const FIRST_YEAR = 2009

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'date', FIRST_YEAR))

// one row per date, one column per indicator
const series = computed<ChartSeries[]>(() =>
  INDICATORS.map((item) => ({
    label: item.label,
    color: item.color,
    kind: item.percent ? 'line' : 'bar',
    axis: item.percent ? 'right' : undefined,
    data: years.value.map((year) =>
      asNumber(
        rows.value.find((row) => String(row.date).startsWith(String(year)))?.[
          item.column
        ]
      )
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
    :y-title="leftTitle"
    :right-title="rightTitle"
    right-format="percent"
    :accessible-label="`Histogramme ${INDICATORS.map((item) => item.label.toLowerCase()).join(' et ')} au 1er janvier, de ${years[0]} à ${years[years.length - 1]}`"
    :height="420"
  />
</template>
