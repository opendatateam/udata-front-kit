<script lang="ts" setup>
import { computed, ref, watch } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import HorizontalBars from '@/custom/justice/components/HorizontalBars.vue'
import {
  fillTitleYear,
  useCardTitleYear
} from '@/custom/justice/utils/cardTitle'
import type { PieSlice } from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  widenRows,
  type Row,
  type WidenSpec
} from '@/custom/justice/utils/tabular'

// shared by the long files shown at their latest year, one bar per category
const props = defineProps<{
  resourceId: string
  // one row per year and category: turned into one column per category first
  widen: WidenSpec
  // bar order, by widened column
  bars: { column: string; label: string; color: string }[]
  // `{annee}` is filled with the year shown
  accessibleLabel: string
  // values are durations in months
  months?: boolean
  // after each value, when not in months
  unit?: string
  // no share of the total, for values that don't add up
  noShare?: boolean
  // color legend, for bars colored by group
  legend?: { label: string; color: string }[]
}>()

const setTitleYear = useCardTitleYear()

const rows = ref<Row[]>([])

// latest year having a value for any bar
const latest = computed(() =>
  rows.value
    .filter((row) =>
      props.bars.some(({ column }) => asNumber(row[column]) !== null)
    )
    .at(-1)
)
const latestYear = computed(() =>
  latest.value ? Number(latest.value[props.widen.year]) : undefined
)
watch(latestYear, (year) => {
  if (year !== undefined) setTitleYear(year)
})

const slices = computed<PieSlice[]>(() =>
  props.bars.flatMap(({ column, label, color }) => {
    const value = asNumber(latest.value?.[column])
    return value === null ? [] : [{ label, value, color }]
  })
)

// about the bars' height, for the loading skeleton
const skeletonHeight = computed(() => props.bars.length * 55)

const { loading, error } = useSectionLoader(async () => {
  rows.value = widenRows(await fetchResourceRows(props.resourceId), props.widen)
})
</script>

<template>
  <ChartState :loading="loading" :error="error" :height="skeletonHeight">
    <ul v-if="legend" class="legend fr-mb-2w">
      <li v-for="item in legend" :key="item.label">
        <span class="swatch" :style="{ background: item.color }" />
        {{ item.label }}
      </li>
    </ul>
    <HorizontalBars
      :slices="slices"
      :months="months"
      :unit="unit"
      :no-share="noShare"
      :accessible-label="fillTitleYear(accessibleLabel, latestYear)"
    />
  </ChartState>
</template>

<style scoped>
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
}

.swatch {
  display: inline-block;
  width: 0.75rem;
  height: 0.75rem;
  margin-right: 0.375rem;
  vertical-align: -0.0625rem;
}
</style>
