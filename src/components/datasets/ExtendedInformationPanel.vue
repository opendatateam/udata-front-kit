<script setup lang="ts">
import type {
  ExtendedDatasetV2WithFullObject,
  TypedHarvest
} from '@/model/dataset'
import {
  DescriptionList,
  DescriptionListDetails,
  DescriptionListTerm,
  MetadataEmptyValue,
  MetadataTitle,
  TechnicalValue
} from '@datagouv/components-next'
import ExtendedInformationPanelItem from './ExtendedInformationPanelItem.vue'

const props = defineProps({
  dataset: {
    type: Object as () => ExtendedDatasetV2WithFullObject,
    required: true
  }
})

const dcatExtras = props.dataset.extras?.dcat
const harvest = props.dataset.harvest as TypedHarvest
const uri = harvest?.uri
// most URIs are resolvable http(s) URLs: keep them clickable
const uriHref = uri && /^https?:\/\//.test(uri) ? uri : undefined

// A category with no filled metadata at all is not shown, like the sections of @datagouv/components-next
const hasValue = Boolean(
  uri || dcatExtras?.accessRights?.length || dcatExtras?.provenance?.length
)
</script>

<template>
  <!-- TODO: use MetadataSection from @datagouv/components-next once released (> 1.6.0, datagouv/cdata#1404) -->
  <section v-if="dataset.harvest && hasValue" class="grid gap-6 py-8">
    <MetadataTitle>Informations étendues</MetadataTitle>
    <DescriptionList>
      <div>
        <DescriptionListTerm
          >Identifiant de ressource unique</DescriptionListTerm
        >
        <DescriptionListDetails>
          <TechnicalValue
            v-if="uri"
            :value="uri"
            :href="uriHref"
            rel="ugc nofollow noopener"
            description="l'identifiant de ressource unique"
          />
          <MetadataEmptyValue v-else />
        </DescriptionListDetails>
      </div>
      <ExtendedInformationPanelItem
        :items="dcatExtras?.accessRights"
        title="Conditions d'accès et d'utilisation"
      />
      <ExtendedInformationPanelItem
        :items="dcatExtras?.provenance"
        title="Généalogie"
      />
    </DescriptionList>
  </section>
</template>
