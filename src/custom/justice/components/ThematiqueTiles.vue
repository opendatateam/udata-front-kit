<script lang="ts" setup>
import {
  thematiqueSources,
  type ThematiqueConf
} from '@/custom/justice/model/config'
import { pictograms } from '@/custom/justice/utils/pictograms'
import { stripFromMarkdown } from '@/utils'

const props = defineProps<{
  thematiques: ThematiqueConf[]
  // homepage: pictograms and short descriptions
  home?: boolean
}>()

// counts the cards showing an actual chart, not the "à venir" placeholders
const vizCount = (thematique: ThematiqueConf) =>
  thematiqueSources(thematique).filter(
    (source) => source.viz && source.resource
  ).length

// the list shows an excerpt, the full description is on the thématique page
const descriptionOf = (thematique: ThematiqueConf) =>
  props.home && thematique.home_description
    ? thematique.home_description
    : thematique.description
      ? stripFromMarkdown(thematique.description, 160)
      : undefined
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
        :description="descriptionOf(thematique)"
        :svg-path="
          home && thematique.pictogram
            ? pictograms[thematique.pictogram]
            : undefined
        "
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
</template>
