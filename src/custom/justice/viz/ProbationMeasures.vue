<script lang="ts" setup>
import { computed, ref, watch } from 'vue'

import ChartState from '@/custom/justice/components/ChartState.vue'
import HorizontalBars from '@/custom/justice/components/HorizontalBars.vue'
import { BLUE, PURPLE, type PieSlice } from '@/custom/justice/utils/chartTheme'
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

const emit = defineEmits<{
  // year shown, for the card title's `{annee}`
  'latest-year': [year: number]
}>()

const CATEGORIES = [
  { key: 'Mesures post-sentencielles', color: BLUE },
  { key: 'Mesures de sûreté', color: PURPLE }
]

// bar order; `key` is the data's `type_mesure`, `label` spells out its acronyms
const MEASURES = [
  {
    key: 'SME / Sursis probatoire',
    label: 'Sursis avec mise à l’épreuve (SME) / sursis probatoire',
    category: 'Mesures post-sentencielles'
  },
  {
    key: 'Peine de TIG',
    label: 'Travail d’intérêt général (TIG)',
    category: 'Mesures post-sentencielles'
  },
  {
    key: 'Libération conditionnelle',
    label: 'Libération conditionnelle',
    category: 'Mesures post-sentencielles'
  },
  {
    key: 'Peine de DDSE',
    label: 'Détention à domicile sous surveillance électronique (DDSE)',
    category: 'Mesures post-sentencielles'
  },
  {
    key: 'Interdiction de séjour',
    label: 'Interdiction de séjour',
    category: 'Mesures post-sentencielles'
  },
  {
    key: 'Autres mesures',
    label: 'Autres mesures post-sentencielles',
    category: 'Mesures post-sentencielles'
  },
  {
    key: 'Suivi socio-judiciaire',
    label: 'Suivi socio-judiciaire',
    category: 'Mesures de sûreté'
  },
  {
    key: 'Autres mesures de sûreté',
    label: 'Autres mesures de sûreté',
    category: 'Mesures de sûreté'
  }
]

const rows = ref<TabularRow[]>([])

const latest = computed(() => yearsOf(rows.value, 'date').at(-1))
watch(latest, (year) => {
  if (year !== undefined) emit('latest-year', year)
})

// one bar per measure at the latest date, colored by category
const slices = computed<PieSlice[]>(() =>
  MEASURES.flatMap(({ key, label, category }) => {
    const row = rows.value.find(
      (item) =>
        String(item.date).startsWith(String(latest.value)) &&
        normalizeLabel(String(item.type_mesure)) === normalizeLabel(key)
    )
    const value = asNumber(row?.mesures)
    if (value === null) return []
    const color = CATEGORIES.find((item) => item.key === category)?.color
    return [{ label, value, color }]
  })
)

const { loading, error } = useSectionLoader(async () => {
  rows.value = await fetchResourceRows(props.resourceId)
})
</script>

<template>
  <ChartState :loading="loading" :error="error">
    <ul class="legend fr-mb-2w">
      <li v-for="category in CATEGORIES" :key="category.key">
        <span class="swatch" :style="{ background: category.color }" />
        {{ category.key }}
      </li>
    </ul>
    <HorizontalBars
      :slices="slices"
      :accessible-label="`Mesures suivies en milieu ouvert par les SPIP au 1er janvier ${latest}, par type de mesure, en effectifs et en pourcentages`"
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
