<script lang="ts" setup>
import { computed } from 'vue'
import { onBeforeRouteUpdate, useRoute } from 'vue-router'

import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import VizCard from '@/custom/justice/components/VizCard.vue'
import { findThematique } from '@/custom/justice/model/config'
import { vizComponents } from '@/custom/justice/viz'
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
      <div class="fr-grid-row fr-grid-row--gutters">
        <div
          v-for="(source, index) in thematique.sources"
          :key="index"
          class="fr-col-12 fr-col-md-6"
        >
          <VizCard
            :level="2"
            :title="source.title"
            :dataset-id="source.dataset"
            :resource-id="source.resource"
            :source-id="`sources-${thematique.slug}-${index}`"
          >
            <component
              :is="vizComponents[source.viz].component"
              v-if="source.viz && source.resource && vizComponents[source.viz]"
              v-bind="vizComponents[source.viz].props"
              :resource-id="source.resource"
            />
            <p v-else class="fr-text--sm fr-mb-0">Visualisation à venir.</p>
          </VizCard>
        </div>
      </div>
    </JusticeSection>
  </div>
</template>
