<script lang="ts" setup>
import SourceCard from '@/custom/justice/components/SourceCard.vue'
import SourceFigure from '@/custom/justice/components/SourceFigure.vue'
import type { ThematiqueSourceConf } from '@/custom/justice/model/config'
import { CHART_HEIGHT } from '@/custom/justice/utils/chartTheme'

// a source's key figure next to its chart, on a full row
defineProps<{
  source: ThematiqueSourceConf & {
    figure: NonNullable<ThematiqueSourceConf['figure']>
    resource: string
  }
  level: 2 | 3 | 4 | 5
  sourceId: string
}>()

// shorter chart, closer to the key figure's height
provide(CHART_HEIGHT, 300)
</script>

<template>
  <div class="fr-grid-row fr-grid-row--gutters">
    <div class="fr-col-12 fr-col-md-4">
      <SourceFigure
        :source="source"
        :level="level"
        :source-id="`${sourceId}-figure`"
      />
    </div>
    <div class="fr-col-12 fr-col-md-8">
      <SourceCard :source="source" :level="level" :source-id="sourceId" />
    </div>
  </div>
</template>
