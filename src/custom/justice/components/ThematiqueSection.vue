<script lang="ts" setup>
import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import SourceGrid from '@/custom/justice/components/SourceGrid.vue'
import type { ThematiqueSectionConf } from '@/custom/justice/model/config'

// a section of a thématique page, with its charts or its own sections one heading level down
const props = defineProps<{
  section: ThematiqueSectionConf
  level: 2 | 3
  // prefix for the cards' sources ids, unique on the page
  idPrefix: string
}>()

// cards one heading level down
const cardLevel = computed(() => (props.level + 1) as 3 | 4)
</script>

<template>
  <JusticeSection
    :id="`section-${section.slug}`"
    :class="level === 2 ? 'fr-mb-6w' : 'fr-mb-4w'"
    :level="level"
    :title="section.title"
    :description="section.description"
  >
    <!-- sub-sections, two levels at most -->
    <template v-if="level === 2 && section.sections?.length">
      <ThematiqueSection
        v-for="sub in section.sections"
        :key="sub.slug"
        :section="sub"
        :level="3"
        :id-prefix="idPrefix"
      />
    </template>
    <SourceGrid
      v-else-if="section.sources?.length"
      :sources="section.sources"
      :level="cardLevel"
      :id-prefix="`${idPrefix}-${section.slug}`"
    />
    <p v-else class="fr-text--sm fr-mb-0">
      Aucune donnée disponible pour le moment.
    </p>
  </JusticeSection>
</template>
