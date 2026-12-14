<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import {
  BLUE,
  RED,
  useChartHeight,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

// counts are bars or lines in the main panel, percentages are lines in a lower panel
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
    percent: true,
    color: RED
  },
  {
    column: 'etablissements_penitenciaires',
    label: 'Établissements pénitentiaires',
    axisTitle: 'Nombre d’établissements au 1er janvier',
    percent: false,
    line: true,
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
// short: the lower panel is too low for a long vertical title
const lowerTitle = INDICATORS.find((item) => item.percent)?.label

// figures are yearly from 2009 (2000 and 2005 before), same range as the personnes écrouées chart
const FIRST_YEAR = 2009

const rows = ref<TabularRow[]>([])

const years = computed(() => yearsOf(rows.value, 'date'))

// one row per date, one column per indicator
const series = computed<ChartSeries[]>(() =>
  INDICATORS.map((item) => ({
    label: item.label,
    color: item.color,
    kind: item.percent || item.line ? 'line' : 'bar',
    panel: item.percent ? 'lower' : undefined,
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
      :y-title="leftTitle"
      :lower-title="lowerTitle"
      lower-format="percent"
      :accessible-label="`${INDICATORS.some((item) => !item.percent && !item.line) ? 'Histogramme' : 'Courbe'} ${INDICATORS.map((item) => item.label.toLowerCase()).join(' et ')} au 1er janvier, de ${years[0]} à ${years[years.length - 1]}`"
      :height="chartHeight"
    />
  </ChartState>
</template>
