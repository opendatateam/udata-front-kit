<script lang="ts" setup>
import config from '@/config'
import CarriedBy from '@/custom/justice/components/CarriedBy.vue'
import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import KeyFigures from '@/custom/justice/components/KeyFigures.vue'
import LocalJurisdictions from '@/custom/justice/components/LocalJurisdictions.vue'
import ThematiqueTiles from '@/custom/justice/components/ThematiqueTiles.vue'
import { justiceConf } from '@/custom/justice/model/config'
import { useCanonicalUrl, useMeta } from '@/utils/seo'

useMeta({
  description: () => config.website.homepage.meta_description,
  canonicalUrl: useCanonicalUrl()
})
</script>

<template>
  <h1 class="fr-sr-only">{{ config.website.homepage.title }}</h1>
  <div class="bands">
    <div class="band fr-py-6w">
      <div class="fr-container">
        <KeyFigures />
      </div>
    </div>
    <div class="band fr-py-6w">
      <div class="fr-container">
        <JusticeSection title="Explorer les chiffres de la justice">
          <ThematiqueTiles :thematiques="justiceConf.thematiques" />
        </JusticeSection>
      </div>
    </div>
    <div class="band fr-py-6w">
      <div class="fr-container">
        <CarriedBy />
      </div>
    </div>
    <!-- no bottom padding: the footer's top margin already separates it -->
    <div class="band fr-pt-6w">
      <div class="fr-container">
        <LocalJurisdictions />
      </div>
    </div>
  </div>
</template>

<style scoped>
.band:nth-child(odd) {
  background: var(--background-default-grey);
}

.band:nth-child(even) {
  background: var(--background-alt-blue-france);
}
</style>
