<script lang="ts" setup>
import { computed, ref, watch } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import HorizontalBars from '@/custom/justice/components/HorizontalBars.vue'
import { useCardTitleYear } from '@/custom/justice/utils/cardTitle'
import { BLUE, type PieSlice } from '@/custom/justice/utils/chartTheme'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  normalizeLabel,
  yearsOf,
  type TabularRow
} from '@/custom/justice/utils/tabular'

const props = defineProps<{
  resourceId: string
}>()

const setTitleYear = useCardTitleYear()

// bar order, first instance to the highest court
const JURISDICTIONS = [
  'Tribunaux administratifs',
  'Cours administratives d’appel',
  'Conseil d’État'
]

// about the height of three bars, for the loading skeleton
const SKELETON_HEIGHT = 160

const rows = ref<TabularRow[]>([])

const latest = computed(() => yearsOf(rows.value, 'annee').at(-1))
watch(latest, (year) => {
  if (year !== undefined) setTitleYear(year)
})

// one bar per jurisdiction at the latest year, one color: a single measure
const slices = computed<PieSlice[]>(() =>
  JURISDICTIONS.flatMap((label) => {
    const row = rows.value.find(
      (item) =>
        Number(item.annee) === latest.value &&
        normalizeLabel(String(item.juridiction)) === normalizeLabel(label)
    )
    const value = asNumber(row?.delai_moyen_jours)
    return value === null ? [] : [{ label, value, color: BLUE }]
  })
)

const { loading, error } = useSectionLoader(async () => {
  rows.value = await fetchResourceRows(props.resourceId)
})
</script>

<template>
  <ChartState :loading="loading" :error="error" :height="SKELETON_HEIGHT">
    <HorizontalBars
      :slices="slices"
      unit="jours"
      no-share
      :accessible-label="`Délai moyen de jugement en ${latest} par juridiction administrative, en jours`"
    />
  </ChartState>
</template>
