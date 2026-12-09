<script lang="ts" setup>
import { computed, ref } from 'vue'

import JurisdictionMap, {
  type JurisdictionLayer
} from '@/custom/justice/components/JurisdictionMap.vue'
import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import VizCard from '@/custom/justice/components/VizCard.vue'
import { COURTS, fetchCourtLayers } from '@/custom/justice/utils/courts'
import { SAMPLE_DATASET_ID } from '@/custom/justice/utils/dataset'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'

const layers = ref<JurisdictionLayer[]>([])
const selectedCourt = ref<string>(COURTS[0].id)
const selectedResource = computed(
  () =>
    (COURTS.find((court) => court.id === selectedCourt.value) ?? COURTS[0])
      .resource
)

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
    <VizCard
      :dataset-id="SAMPLE_DATASET_ID"
      :resource-id="selectedResource"
      source-id="sources-juridictions"
      source="Le contour est le ressort de la juridiction, le territoire sur lequel elle est compétente. Le survol assombrit la zone et affiche son nom."
    >
      <JurisdictionMap v-model:selected="selectedCourt" :layers="layers" />
    </VizCard>
  </JusticeSection>
</template>
