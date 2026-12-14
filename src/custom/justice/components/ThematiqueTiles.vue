<script lang="ts" setup>
import type { ThematiqueConf } from '@/custom/justice/model/config'
import { pictograms } from '@/custom/justice/utils/pictograms'

defineProps<{
  thematiques: ThematiqueConf[]
}>()
</script>

<template>
  <ul class="fr-grid-row fr-grid-row--gutters fr-raw-list" role="list">
    <li
      v-for="thematique in thematiques"
      :key="thematique.slug"
      class="fr-col-12 fr-col-md-6 fr-col-lg-4"
    >
      <!-- FIXME: vue-dsfr < 9.0.2 renders download="false" (cmd+click downloads the page), null keeps it out -->
      <DsfrTile
        :title="thematique.title"
        :description="thematique.short_description"
        :svg-path="
          thematique.pictogram ? pictograms[thematique.pictogram] : undefined
        "
        :to="{ name: 'thematique', params: { slug: thematique.slug } }"
        :download="null"
      />
    </li>
  </ul>
</template>
