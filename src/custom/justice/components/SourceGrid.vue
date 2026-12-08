<script lang="ts" setup>
import { ref } from 'vue'

import VizCard from '@/custom/justice/components/VizCard.vue'
import type { ThematiqueSourceConf } from '@/custom/justice/model/config'
import { VIZ_HEIGHT } from '@/custom/justice/utils/chartTheme'
import { vizComponents } from '@/custom/justice/viz'

const props = defineProps<{
  sources: ThematiqueSourceConf[]
  // card title level, below the enclosing heading
  level: 2 | 3
  // prefix for the cards' sources ids, unique on the page
  idPrefix: string
}>()

// latest year per card, sent by charts that show a single date
const latestYears = ref<Record<number, number>>({})

// fills a title's `{annee}` once the chart knows it, left out until then
const titleOf = (index: number) => {
  const year = latestYears.value[index]
  const title = props.sources[index].title
  return year
    ? title.replace('{annee}', String(year))
    : title.replace(' {annee}', '')
}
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
        :title="titleOf(index)"
        :dataset-id="source.dataset"
        :resource-id="source.resource"
        :source-id="`${idPrefix}-${index}`"
        :notes="source.notes"
      >
        <!-- reserves the chart's height while its code and data load, so anchors and restored scroll positions stay put -->
        <div
          v-if="source.viz && source.resource && vizComponents[source.viz]"
          :style="{ minHeight: `${VIZ_HEIGHT}px` }"
        >
          <component
            :is="vizComponents[source.viz].component"
            v-bind="vizComponents[source.viz].props"
            :resource-id="source.resource"
            @latest-year="(year: number) => (latestYears[index] = year)"
          />
        </div>
        <p v-else class="fr-text--sm fr-mb-0">Visualisation à venir.</p>
      </VizCard>
    </div>
  </div>
</template>
