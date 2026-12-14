<script lang="ts" setup>
import { ref } from 'vue'

import JurisdictionMap, {
  type JurisdictionLayer
} from '@/custom/justice/components/JurisdictionMap.vue'
import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import VizCard from '@/custom/justice/components/VizCard.vue'
import { COURTS, fetchCourtLayers } from '@/custom/justice/utils/courts'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'

const DATASET_ID =
  'liste-des-juridictions-competentes-pour-les-communes-de-france'
const RESOURCE_ID = '56423a8b-be50-4e96-acf1-23283e44bf85'

const layers = ref<JurisdictionLayer[]>([])
const selectedCourt = ref<string>(COURTS[0].id)

const { loading, error } = useSectionLoader(async () => {
  layers.value = await fetchCourtLayers()
})
</script>

<template>
  <JusticeSection
    title="Connaître vos juridictions locales"
    description="Chaque territoire relève d’une juridiction. Choisissez un type de tribunal pour voir son ressort, puis survolez une zone pour lire son nom."
    loading-label="Préparation de la carte…"
    error-label="La carte n’a pas pu être chargée."
    :loading="loading"
    :error="error"
  >
    <!-- FIXME: rework those data, the map's contours come from the sample dataset 6ae223be71218d1466f1af54 (one resource per court type, utils/courts.ts) -->
    <VizCard
      :dataset-id="DATASET_ID"
      :resource-id="RESOURCE_ID"
      source-id="sources-juridictions"
      source="Le contour est le ressort de la juridiction, le territoire sur lequel elle est compétente. Le survol assombrit la zone et affiche son nom."
    >
      <JurisdictionMap v-model:selected="selectedCourt" :layers="layers" />
    </VizCard>
  </JusticeSection>
</template>
