<script lang="ts" setup>
import VizCard from '@/custom/justice/components/VizCard.vue'
import {
  justiceConf,
  type ThematiqueSourceConf
} from '@/custom/justice/model/config'
import { useChartHeight } from '@/custom/justice/utils/chartTheme'
import { vizComponents } from '@/custom/justice/viz'

// a config source as a card, with its chart from the registry
defineProps<{
  source: ThematiqueSourceConf
  level: 2 | 3 | 4
  sourceId: string
}>()

const chartHeight = useChartHeight()
</script>

<template>
  <VizCard
    :level="level"
    :title="source.title"
    :dataset-id="source.dataset"
    :resource-id="source.resource"
    :source-id="sourceId"
    :caption="source.caption"
    :notes="justiceConf.dev_notes ? source.notes : undefined"
  >
    <!-- reserves the chart's height while its code and data load, so anchors and restored scroll positions stay put; not for fitContent charts -->
    <div
      v-if="source.viz && source.resource && vizComponents[source.viz]"
      :style="{
        minHeight: vizComponents[source.viz].fitContent
          ? undefined
          : `${chartHeight}px`
      }"
    >
      <component
        :is="vizComponents[source.viz].component"
        v-bind="vizComponents[source.viz].props"
        :resource-id="source.resource"
      />
    </div>
    <p v-else class="fr-text--sm fr-mb-0">Visualisation à venir.</p>
  </VizCard>
</template>
