<script lang="ts" setup>
import { justiceConf } from '@/custom/justice/model/config'
import { useCanonicalUrl, useMeta } from '@/utils/seo'

const links = [{ to: '/', text: 'Accueil' }, { text: 'Thématiques' }]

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
        <DsfrTile
          :title="thematique.title"
          :description="thematique.description ?? undefined"
          :details="`${thematique.sources.length} visualisations`"
          :to="{ name: 'thematique', params: { slug: thematique.slug } }"
        />
      </li>
    </ul>
  </div>
</template>
