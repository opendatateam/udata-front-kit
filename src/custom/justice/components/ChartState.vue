<script lang="ts" setup>
import { useChartHeight } from '@/custom/justice/utils/chartTheme'

// shows the chart once its data is loaded, a skeleton of the chart's height or a message otherwise
const props = withDefaults(
  defineProps<{
    loading: boolean
    error: boolean
    // skeleton height, for charts not as tall as the others here (e.g. a few bars)
    height?: number
  }>(),
  { height: undefined }
)

const chartHeight = useChartHeight()
const skeletonHeight = computed(() => props.height ?? chartHeight)

// bar heights of the skeleton, in % of the plot area
const BARS = [55, 70, 48, 82, 64, 90, 58, 74]
</script>

<template>
  <div v-if="loading" role="status">
    <span class="fr-sr-only">Préparation du graphique…</span>
    <svg
      class="skeleton"
      :style="{ height: `${skeletonHeight}px` }"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <rect
        v-for="(bar, index) in BARS"
        :key="index"
        :x="8 + index * 11.5"
        :y="92 - bar"
        width="7"
        :height="bar"
        rx="0.6"
      />
      <rect x="4" y="92" width="94" height="0.6" />
    </svg>
  </div>
  <p v-else-if="error" class="fr-text--sm fr-mb-0">
    Les données n’ont pas pu être chargées.
  </p>
  <slot v-else />
</template>

<style scoped>
.skeleton {
  display: block;
  width: 100%;
  fill: var(--background-contrast-grey);
  animation: pulse 1.6s ease-in-out infinite;
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton {
    animation: none;
  }
}
</style>
