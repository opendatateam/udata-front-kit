<script lang="ts" setup>
import SourceCard from '@/custom/justice/components/SourceCard.vue'
import SourceWithFigure from '@/custom/justice/components/SourceWithFigure.vue'
import type { ThematiqueSourceConf } from '@/custom/justice/model/config'

defineProps<{
  sources: ThematiqueSourceConf[]
  // card title level, below the enclosing heading
  level: 2 | 3 | 4 | 5
  // prefix for the cards' sources ids, unique on the page
  idPrefix: string
}>()
</script>

<template>
  <div class="fr-grid-row fr-grid-row--gutters">
    <template v-for="(source, index) in sources" :key="index">
      <!-- a source with a key figure takes a full row -->
      <div v-if="source.figure && source.resource" class="fr-col-12">
        <SourceWithFigure
          :source="{
            ...source,
            figure: source.figure,
            resource: source.resource
          }"
          :level="level"
          :source-id="`${idPrefix}-${index}`"
        />
      </div>
      <div v-else class="fr-col-12 fr-col-md-6">
        <SourceCard
          :source="source"
          :level="level"
          :source-id="`${idPrefix}-${index}`"
        />
      </div>
    </template>
  </div>
</template>
