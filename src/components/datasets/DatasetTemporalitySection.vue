<script setup lang="ts">
import type {
  ExtendedDatasetV2WithFullObject,
  TypedHarvest
} from '@/model/dataset'
import {
  DateRangeDetails,
  DescriptionList,
  DescriptionListDetails,
  DescriptionListTerm,
  FormattedDate,
  MetadataEmptyValue,
  MetadataTitle
} from '@datagouv/components-next'

const props = defineProps<{
  dataset: ExtendedDatasetV2WithFullObject
}>()

// Kept apart from the DatasetTemporalitySection of @datagouv/components-next: a harvested
// dataset shows the dates of its source (creation, publication, revision), and a date its
// source does not give is hidden rather than shown as empty, since data.gouv.fr has one.
const harvest = props.dataset.harvest as TypedHarvest
const createdAt = harvest ? harvest?.created_at : props.dataset.created_at
const issuedAt = harvest?.issued_at
const modifiedAt = harvest ? harvest?.modified_at : props.dataset.last_update
const modifiedLabel = harvest ? 'Dernière révision' : 'Dernière mise à jour'
</script>

<template>
  <!-- TODO: use MetadataSection from @datagouv/components-next once released (> 1.6.0, datagouv/cdata#1404) -->
  <section class="grid gap-6 py-8">
    <MetadataTitle>Temporalité</MetadataTitle>
    <DescriptionList>
      <div v-if="createdAt">
        <DescriptionListTerm>Date de création</DescriptionListTerm>
        <DescriptionListDetails>
          <FormattedDate :date="createdAt" />
        </DescriptionListDetails>
      </div>
      <div v-if="issuedAt">
        <DescriptionListTerm>Date de publication</DescriptionListTerm>
        <DescriptionListDetails>
          <FormattedDate :date="issuedAt" />
        </DescriptionListDetails>
      </div>
      <div v-if="modifiedAt">
        <DescriptionListTerm>{{ modifiedLabel }}</DescriptionListTerm>
        <DescriptionListDetails>
          <FormattedDate :date="modifiedAt" />
        </DescriptionListDetails>
      </div>
      <div>
        <DescriptionListTerm>Fréquence</DescriptionListTerm>
        <DescriptionListDetails>
          <template v-if="dataset.frequency">
            {{ dataset.frequency.label }}
          </template>
          <MetadataEmptyValue v-else />
        </DescriptionListDetails>
      </div>
      <div>
        <DescriptionListTerm>Couverture temporelle</DescriptionListTerm>
        <DescriptionListDetails>
          <DateRangeDetails
            v-if="dataset.temporal_coverage"
            :range="dataset.temporal_coverage"
          />
          <MetadataEmptyValue v-else />
        </DescriptionListDetails>
      </div>
    </DescriptionList>
  </section>
</template>
