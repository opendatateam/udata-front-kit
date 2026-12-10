<script lang="ts" setup>
import { computed } from 'vue'
import { onBeforeRouteUpdate, useRoute } from 'vue-router'

import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import SourceGrid from '@/custom/justice/components/SourceGrid.vue'
import ThematiqueSection from '@/custom/justice/components/ThematiqueSection.vue'
import ThematiqueSideMenu from '@/custom/justice/components/ThematiqueSideMenu.vue'
import { findThematique } from '@/custom/justice/model/config'
import { useCanonicalUrl, useMeta } from '@/utils/seo'

const route = useRoute()

// route guards guarantee the slug exists
const thematique = computed(() => findThematique(route.params.slug as string)!)

// the route's beforeEnter doesn't run when only the slug changes
onBeforeRouteUpdate((to) => {
  if (!findThematique(to.params.slug as string)) {
    return { name: 'not_found' }
  }
})

const links = computed(() => [
  { to: '/', text: 'Accueil' },
  { text: 'Explorer les chiffres de la justice' },
  { text: thematique.value.title }
])

useMeta({
  title: () => thematique.value.title,
  description: () => thematique.value.short_description,
  canonicalUrl: useCanonicalUrl()
})
</script>

<template>
  <div class="fr-container">
    <DsfrBreadcrumb class="fr-mb-1v" :links="links" />
  </div>
  <div class="fr-container fr-pb-6w">
    <!-- sectioned thématiques: side menu on the left, sections and their sub-sections on the right -->
    <div
      v-if="thematique.sections?.length"
      :key="thematique.slug"
      class="fr-grid-row fr-grid-row--gutters"
    >
      <div class="fr-col-12 fr-col-md-3">
        <ThematiqueSideMenu :sections="thematique.sections" />
      </div>
      <div class="fr-col-12 fr-col-md-9">
        <JusticeSection
          :level="1"
          :title="thematique.title"
          :description="thematique.description"
        >
          <ThematiqueSection
            v-for="section in thematique.sections"
            :key="section.slug"
            :section="section"
            :level="2"
            :id-prefix="`sources-${thematique.slug}`"
          />
        </JusticeSection>
      </div>
    </div>
    <JusticeSection
      v-else
      :key="thematique.slug"
      :level="1"
      :title="thematique.title"
      :description="thematique.description"
    >
      <SourceGrid
        :sources="thematique.sources ?? []"
        :level="2"
        :id-prefix="`sources-${thematique.slug}`"
      />
    </JusticeSection>
  </div>
</template>
