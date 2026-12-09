<script lang="ts" setup>
import VizCard from '@/custom/justice/components/VizCard.vue'
import type { ThematiqueSourceConf } from '@/custom/justice/model/config'
import { VIZ_HEIGHT } from '@/custom/justice/utils/chartTheme'
import { vizComponents } from '@/custom/justice/viz'

defineProps<{
  sources: ThematiqueSourceConf[]
  // card title level, below the enclosing heading
  level: 2 | 3
  // prefix for the cards' sources ids, unique on the page
  idPrefix: string
}>()
</script>

<template>
  <div class="fr-grid-row fr-grid-row--gutters">
    <div
      v-for="(source, index) in sources"
      :key="index"
      class="fr-col-12 fr-col-md-6"
    >
      <VizCard
        :level="level"
        :title="source.title"
        :dataset-id="source.dataset"
        :resource-id="source.resource"
        :source-id="`${idPrefix}-${index}`"
        :notes="source.notes"
      >
        <!-- reserves the chart's height while its code and data load, so anchors and restored scroll positions stay put; not for fitContent charts -->
        <div
          v-if="source.viz && source.resource && vizComponents[source.viz]"
          :style="{
            minHeight: vizComponents[source.viz].fitContent
              ? undefined
              : `${VIZ_HEIGHT}px`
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
    </div>
  </div>
</template>
