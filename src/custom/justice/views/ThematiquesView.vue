<script lang="ts" setup>
import {
  justiceConf,
  thematiqueSources,
  type ThematiqueConf
} from '@/custom/justice/model/config'
import { stripFromMarkdown } from '@/utils'
import { useCanonicalUrl, useMeta } from '@/utils/seo'

const links = [{ to: '/', text: 'Accueil' }, { text: 'Thématiques' }]

// counts the cards showing an actual chart, not the "à venir" placeholders
const vizCount = (thematique: ThematiqueConf) =>
  thematiqueSources(thematique).filter(
    (source) => source.viz && source.resource
  ).length

// tiles show an excerpt, the full description is on the thématique page
const excerpt = (description: string | null | undefined) =>
  description ? stripFromMarkdown(description, 160) : undefined

useMeta({
  description: () => 'Explorer les données de la justice par thématique.',
  canonicalUrl: useCanonicalUrl()
})
</script>

<template>
  <div class="fr-container">
    <DsfrBreadcrumb class="fr-mb-1v" :links="links" />
  </div>
  <div class="fr-container fr-pb-6w">
    <h1>Thématiques</h1>
    <ul class="fr-grid-row fr-grid-row--gutters fr-raw-list" role="list">
      <li
        v-for="thematique in justiceConf.thematiques"
        :key="thematique.slug"
        class="fr-col-12 fr-col-md-6 fr-col-lg-4"
      >
        <!-- FIXME: vue-dsfr < 9.0.2 renders download="false" (cmd+click downloads the page), null keeps it out -->
        <DsfrTile
          :title="thematique.title"
          :description="excerpt(thematique.description)"
          :to="{ name: 'thematique', params: { slug: thematique.slug } }"
          :download="null"
        >
          <template #start-details>
            <DsfrBadge
              v-if="vizCount(thematique) > 0"
              type="info"
              small
              no-icon
              :label="`${vizCount(thematique)} visualisation${vizCount(thematique) > 1 ? 's' : ''}`"
            />
            <!-- plain DSFR badge: DsfrBadge always adds a type, so it can't be neutral grey -->
            <p v-else class="fr-badge fr-badge--sm">À venir</p>
          </template>
        </DsfrTile>
      </li>
    </ul>
  </div>
</template>
