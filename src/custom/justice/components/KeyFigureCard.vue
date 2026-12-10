<script lang="ts" setup>
import VizCard from '@/custom/justice/components/VizCard.vue'

// one key figure, with its year, an explanation and its sources
withDefaults(
  defineProps<{
    // already formatted
    value: string
    label: string
    year?: number
    explanation?: string
    // heading level of the label
    level?: 2 | 3 | 4 | 5
    // sources accordion, left out without sourceId
    sourceId?: string
    datasetId?: string
    resourceId?: string
  }>(),
  {
    year: undefined,
    explanation: undefined,
    level: 3,
    sourceId: undefined,
    datasetId: undefined,
    resourceId: undefined
  }
)
</script>

<template>
  <VizCard
    :level="level"
    :source-id="sourceId"
    :dataset-id="datasetId"
    :resource-id="resourceId"
  >
    <p class="figure fr-mb-1w">{{ value }}</p>
    <component :is="`h${level}`" class="stat-title fr-mb-1v">
      {{ label }}
    </component>
    <p v-if="year" class="fr-mb-1w fr-text-mention--grey">En {{ year }}</p>
    <p v-if="explanation" class="fr-mb-0">{{ explanation }}</p>
  </VizCard>
</template>

<style scoped>
.figure {
  color: var(--text-title-blue-france);
  font-size: clamp(2rem, 1.5vw + 1.25rem, 2.75rem);
  font-weight: 700;
  line-height: 1.1;
}

.stat-title {
  font-size: 1.125rem;
  text-wrap: balance;
}
</style>
