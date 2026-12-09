<script lang="ts" setup>
import VizCard from '@/custom/justice/components/VizCard.vue'

// one key figure, with its year
defineProps<{
  // already formatted
  value: string
  label: string
  year?: number
}>()
</script>

<template>
  <VizCard>
    <p class="figure fr-mb-1w">{{ value }}</p>
    <h3 class="stat-title fr-mb-1v">{{ label }}</h3>
    <p v-if="year" class="fr-mb-1w fr-text-mention--grey">En {{ year }}</p>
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
