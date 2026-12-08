<script lang="ts" setup>
import { DsfrSummary } from '@gouvminint/vue-dsfr'
import { computed } from 'vue'
import { onBeforeRouteUpdate, useRoute } from 'vue-router'

import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import SourceGrid from '@/custom/justice/components/SourceGrid.vue'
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

const summaryAnchors = computed(() =>
  (thematique.value.sections ?? []).map((section) => ({
    link: `#section-${section.slug}`,
    name: section.title
  }))
)

const links = computed(() => [
  { to: '/', text: 'Accueil' },
  { to: '/thematiques', text: 'Thématiques' },
  { text: thematique.value.title }
])

useMeta({
  title: () => thematique.value.title,
  description: () => thematique.value.description ?? undefined,
  canonicalUrl: useCanonicalUrl()
})
</script>

<template>
  <div class="fr-container">
    <DsfrBreadcrumb class="fr-mb-1v" :links="links" />
  </div>
  <div class="fr-container fr-pb-6w">
    <JusticeSection
      :key="thematique.slug"
      :level="1"
      :title="thematique.title"
      :description="thematique.description"
    >
      <SourceGrid
        v-if="thematique.sources?.length"
        :sources="thematique.sources"
        :level="2"
        :id-prefix="`sources-${thematique.slug}`"
      />
      <template v-if="thematique.sections?.length">
        <DsfrSummary
          class="fr-mb-6w"
          title="Sommaire"
          :anchors="summaryAnchors"
        />
        <JusticeSection
          v-for="section in thematique.sections"
          :id="`section-${section.slug}`"
          :key="section.slug"
          class="fr-mb-6w"
          :title="section.title"
          :description="section.description"
        >
          <SourceGrid
            :sources="section.sources"
            :level="3"
            :id-prefix="`sources-${thematique.slug}-${section.slug}`"
          />
        </JusticeSection>
      </template>
    </JusticeSection>
  </div>
</template>
