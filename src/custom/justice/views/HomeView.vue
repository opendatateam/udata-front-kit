<script lang="ts" setup>
import config from '@/config'
import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import KeyFigures from '@/custom/justice/components/KeyFigures.vue'
import LocalJurisdictions from '@/custom/justice/components/LocalJurisdictions.vue'
import SourceGrid from '@/custom/justice/components/SourceGrid.vue'
import ThematiqueTiles from '@/custom/justice/components/ThematiqueTiles.vue'
import { justiceConf, thematiqueSources } from '@/custom/justice/model/config'
import { useCanonicalUrl, useMeta } from '@/utils/seo'

// thématique charts shown in the activité block, by `viz` key
const ACTIVITY_VIZ = [
  'affaires-tribunaux-judiciaires',
  'condamnations-par-nature-de-peine'
]

const activitySources = justiceConf.thematiques
  .flatMap(thematiqueSources)
  .filter((source) => source.viz && ACTIVITY_VIZ.includes(source.viz))
  .sort(
    (a, b) =>
      ACTIVITY_VIZ.indexOf(a.viz ?? '') - ACTIVITY_VIZ.indexOf(b.viz ?? '')
  )

const homeThematiques = justiceConf.thematiques.filter(
  (thematique) => thematique.home_description
)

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
        <JusticeSection
          title="L’activité des tribunaux"
          description="Chaque année, les tribunaux reçoivent plus d’un million de litiges du quotidien et prononcent plus d’un demi-million de condamnations."
        >
          <SourceGrid
            :sources="activitySources"
            :level="3"
            id-prefix="sources-activite"
          />
          <p class="fr-text--sm fr-mt-2w fr-mb-0">
            Les affaires civiles nouvelles ont augmenté d’environ 20 % depuis
            2020 ; les condamnations ont retrouvé en 2021 leur niveau d’avant la
            crise sanitaire.
          </p>
        </JusticeSection>
      </div>
    </div>
    <div class="band fr-py-6w">
      <div class="fr-container">
        <LocalJurisdictions />
      </div>
    </div>
    <div class="band fr-py-6w">
      <div class="fr-container">
        <JusticeSection title="Thématiques">
          <ThematiqueTiles :thematiques="homeThematiques" home />
          <p class="fr-mt-5w fr-mb-0">
            <RouterLink
              class="fr-link fr-icon-arrow-right-line fr-link--icon-right"
              :to="{ name: 'thematiques' }"
            >
              Toutes les thématiques
            </RouterLink>
          </p>
        </JusticeSection>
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
