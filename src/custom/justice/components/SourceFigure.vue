<script lang="ts" setup>
import { computed, ref } from 'vue'

import KeyFigureCard from '@/custom/justice/components/KeyFigureCard.vue'
import type { ThematiqueSourceConf } from '@/custom/justice/model/config'
import { formatMonths } from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  widenRows,
  type Row,
  type WidenSpec
} from '@/custom/justice/utils/tabular'
import { vizComponents } from '@/custom/justice/viz'

// a source's key figure: its column's value at the latest year having one, in months (délais)
const props = defineProps<{
  source: ThematiqueSourceConf & {
    figure: NonNullable<ThematiqueSourceConf['figure']>
    resource: string
  }
  level: 2 | 3 | 4 | 5
  sourceId: string
}>()

const rows = ref<Row[]>([])

const latest = computed(() =>
  rows.value
    .map((row) => ({
      year: Number(row.annee),
      value: asNumber(row[props.source.figure.column])
    }))
    .filter((item) => item.value !== null)
    .sort((a, b) => a.year - b.year)
    .at(-1)
)

const { loading, error } = useSectionLoader(async () => {
  // same request as the chart; long files are widened like the chart's
  const all = await fetchResourceRows(props.source.resource)
  const widen = props.source.viz
    ? (vizComponents[props.source.viz]?.props?.widen as WidenSpec | undefined)
    : undefined
  rows.value = widen ? widenRows(all, widen) : all
})

const value = computed(() =>
  loading.value || error.value || latest.value?.value == null
    ? '—'
    : formatMonths(latest.value.value)
)
</script>

<template>
  <KeyFigureCard
    :value="value"
    :label="source.figure.label"
    :year="latest?.year"
    :explanation="source.figure.explanation"
    :level="level"
    :source-id="sourceId"
    :dataset-id="source.dataset"
    :resource-id="source.resource"
  />
</template>
