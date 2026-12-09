<script lang="ts" setup>
import ThematiqueTiles from '@/custom/justice/components/ThematiqueTiles.vue'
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
    <ThematiqueTiles :thematiques="justiceConf.thematiques" />
  </div>
</template>
