<script setup lang="ts">
import ContactPoints from '@/components/datasets/ContactPoints.vue'
import DatasetNetworks from '@/components/datasets/DatasetNetworks.vue'
import MetricsStatBoxes from '@/components/MetricsStatBoxes.vue'
import SidebarOwner from '@/components/SidebarOwner.vue'
import config from '@/config'
import type { TypedHarvest } from '@/model/dataset'
import { useCurrentPageConf } from '@/router/utils'
import { useDatasetsConf } from '@/utils/config'
import { useBadges } from '@/utils/dataset'
import type { DatasetV2WithFullObject } from '@datagouv/components-next'
import {
  AppLink,
  DatasetQuality,
  DescriptionList,
  DescriptionListDetails,
  DescriptionListTerm,
  FormattedDate,
  HelpToggletip,
  LabelTag,
  MetadataSidebar,
  SimpleBanner
} from '@datagouv/components-next'
import { toRef } from 'vue'

const props = defineProps({
  dataset: {
    type: Object as PropType<DatasetV2WithFullObject>,
    required: true
  }
})

const datasetsConf = useDatasetsConf()
const { pageKey, pageConf } = useCurrentPageConf()

const harvest = computed(() => props.dataset.harvest as TypedHarvest)
const datasetRef = toRef(props.dataset)
const badges = useBadges(datasetRef)

// Only link badges to a filtered search when the current page actually exposes that filter.
const hasBadgeFilter = pageConf.filters.some((f) => f.type === 'badge')

const badgeUrl = (kind: string) =>
  hasBadgeFilter ? { name: pageKey, query: { badge: kind } } : undefined

const showHarvestQualityWarning = computed(() => {
  const backend = harvest.value?.backend
  const warningBackends = datasetsConf.harvest_backends_quality_warning || []
  return backend && warningBackends.includes(backend)
})

const hasContactPointsWithSpecificRole = computed(() => {
  if (!props.dataset) return false
  return props.dataset.contact_points.some(
    (contactPoint) => contactPoint.role !== 'contact'
  )
})
</script>

<template>
  <!-- Row order follows the dataset sidebar of datagouv/cdata -->
  <MetadataSidebar class="fr-col-12 fr-col-md-4">
    <DescriptionList single-column>
      <div>
        <DescriptionListTerm>
          {{ hasContactPointsWithSpecificRole ? 'Diffuseur' : 'Producteur' }}
        </DescriptionListTerm>
        <DescriptionListDetails>
          <SidebarOwner :object="dataset" />
        </DescriptionListDetails>
      </div>
      <DatasetNetworks :dataset-id="dataset.id" />
      <div v-if="dataset.contact_points.length">
        <DescriptionListTerm>
          {{ hasContactPointsWithSpecificRole ? 'Attributions' : 'Contacts' }}
        </DescriptionListTerm>
        <DescriptionListDetails>
          <ContactPoints :contact-points="dataset.contact_points" />
        </DescriptionListDetails>
      </div>
      <!-- TODO: use LicenseValue from @datagouv/components-next once released (> 1.6.0, datagouv/cdata#1406) -->
      <div v-if="dataset.license && dataset.access_type === 'open'">
        <DescriptionListTerm>Licence</DescriptionListTerm>
        <DescriptionListDetails>
          <AppLink
            v-if="dataset.license.url"
            :to="dataset.license.url"
            class="metadata-link"
          >
            {{ dataset.license.title }}
          </AppLink>
          <template v-else>{{ dataset.license.title }}</template>
        </DescriptionListDetails>
      </div>
      <div v-if="harvest?.modified_at">
        <DescriptionListTerm>Dernière révision</DescriptionListTerm>
        <DescriptionListDetails>
          <FormattedDate :date="harvest.modified_at" />
        </DescriptionListDetails>
      </div>
      <div v-else>
        <DescriptionListTerm>Dernière mise à jour</DescriptionListTerm>
        <DescriptionListDetails>
          <FormattedDate :date="dataset.last_update" />
        </DescriptionListDetails>
      </div>
    </DescriptionList>

    <MetricsStatBoxes object-type="dataset" :object-id="dataset.id" />

    <DatasetQuality
      v-if="config.website.show_quality_component"
      :quality="dataset.quality"
    />

    <SimpleBanner
      v-if="showHarvestQualityWarning"
      type="primary-frame"
      class="text-sm"
    >
      La qualité des métadonnées peut être trompeuse car les métadonnées de la
      source originale peuvent avoir été perdues lors de leur récupération. Nous
      travaillons actuellement à améliorer la situation.
    </SimpleBanner>

    <DescriptionList v-if="badges.length > 0" single-column>
      <div>
        <DescriptionListTerm>
          <HelpToggletip class="flex" label="Label">
            <template #toggletip>
              <section class="flex flex-col gap-3">
                <p class="m-0 text-sm/[22px] font-semibold text-gray-title">
                  Label
                </p>
                <p class="m-0 text-sm/[22px] text-gray-title">
                  Certains jeux de données bénéficient d'un ou plusieurs labels
                  reconnus au niveau national, européen ou international. Ces
                  labels peuvent signaler une valeur réglementaire ou une
                  importance stratégique.
                </p>
              </section>
            </template>
          </HelpToggletip>
        </DescriptionListTerm>
        <DescriptionListDetails class="flex flex-wrap gap-1">
          <LabelTag
            v-for="badge in badges"
            :key="badge.kind"
            :badge
            :url="badgeUrl(badge.kind)"
          />
        </DescriptionListDetails>
      </div>
    </DescriptionList>

    <SimpleBanner
      v-if="harvest?.remote_url"
      type="primary-frame"
      class="text-sm"
    >
      Ce jeu de données provient d'un portail externe.
      <AppLink
        :to="harvest.remote_url"
        target="_blank"
        rel="ugc nofollow noopener"
      >
        Voir la source originale.
      </AppLink>
    </SimpleBanner>
  </MetadataSidebar>
</template>
