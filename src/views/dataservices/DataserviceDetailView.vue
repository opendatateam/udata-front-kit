<script setup lang="ts">
import type { DatasetV2 } from '@datagouv/components-next'
import {
  AccessTypeBadge,
  AppLink,
  DatasetCard,
  DescriptionList,
  DescriptionListDetails,
  DescriptionListTerm,
  FormattedDate,
  MetadataSidebar,
  MetadataTitle,
  ReadMore,
  SimpleBanner,
  TechnicalValue
} from '@datagouv/components-next'
import { capitalize } from 'vue'

import ContactPoints from '@/components/datasets/ContactPoints.vue'
import DiscussionsList from '@/components/DiscussionsList.vue'
import GenericContainer from '@/components/GenericContainer.vue'
import MetricsStatBoxes from '@/components/MetricsStatBoxes.vue'
import SidebarOwner from '@/components/SidebarOwner.vue'
import TabsWithCounts from '@/components/TabsWithCounts.vue'
import VIconDsfr from '@/components/VIconDsfr.vue'
import type { BreadcrumbItem } from '@/model/breadcrumb'
import { useCurrentPageConf, useRouteItem } from '@/router/utils'
import { useDataserviceStore } from '@/store/DataserviceStore'
import { descriptionFromMarkdown } from '@/utils'
import { useAsyncComponent } from '@/utils/component'
import { useLabels } from '@/utils/labels'
import { getStatusBadge } from '@/utils/objectStatus'
import { useMeta } from '@/utils/seo'
import { Tab, tabIds, useRoutedTabs } from '@/utils/tabs'
import { OpenApiViewer } from '@datagouv/components-next'

const dataserviceStore = useDataserviceStore()

const datasets: Ref<DatasetV2[]> = ref([])
const currentPage = ref(1)

// authenticated: lets a logged-in user see private dataservices they can read
const dataserviceIdOrSlug = useRouteItem(
  (idOrSlug) =>
    dataserviceStore.load(idOrSlug, {
      toasted: false,
      redirectNotFound: true,
      authenticated: true
    }),
  {
    onLoaded: () => {
      datasets.value = []
      currentPage.value = 1
      loadDatasets()
    },
    replaceWithSlug: true
  }
)

const dataservice = computed(() =>
  dataserviceStore.get(dataserviceIdOrSlug.value)
)
const statusBadge = computed(
  () =>
    dataservice.value &&
    getStatusBadge({
      deleted: dataservice.value.deleted_at,
      archived: dataservice.value.archived_at,
      private: dataservice.value.private
    })
)
// totals are stored by id, while the route can hold a slug
const total = computed(
  () => dataserviceStore.datasetsTotals[dataservice.value?.id ?? '']?.total || 0
)

const { pageKey, meta, pageConf } = useCurrentPageConf()
const labels = useLabels(pageConf.labels)

const CardComponent = useAsyncComponent(() => meta?.datasetCardComponent, {
  fallback: DatasetCard
})
const showDiscussions = pageConf.resources_tabs.discussions.display
const isSwaggerOpened = ref(false)

const pagination = computed(() =>
  dataservice.value
    ? dataserviceStore.getDatasetsPagination(dataservice.value.id)
    : []
)

const loadDatasets = async () => {
  const current = dataservice.value
  const response = await dataserviceStore.getDatasetsForDataservice(
    current,
    currentPage.value
  )
  // skip if the user navigated elsewhere meanwhile
  if (response && current === dataservice.value) {
    datasets.value = response.data
  }
}

const goToPage = (page: number) => {
  currentPage.value = page + 1
  loadDatasets()
}

const links = computed(() => {
  const breadcrumbs: BreadcrumbItem[] = [{ to: '/', text: 'Accueil' }]
  breadcrumbs.push({
    to: pageConf.list_all === true ? { name: pageKey || 'dataservices' } : '',
    text: pageConf.breadcrumb_title || pageConf.title
  })
  breadcrumbs.push({ to: '', text: dataservice.value?.title ?? '' })
  return breadcrumbs
})

const discussionsList =
  useTemplateRef<InstanceType<typeof DiscussionsList>>('discussionsList')

const { tabs, activeIndex } = useRoutedTabs(() => [
  { slug: Tab.DATASETS, title: 'Données', count: total.value },
  {
    slug: Tab.DISCUSSIONS,
    title: 'Discussions',
    count:
      discussionsList.value?.total ??
      dataservice.value?.metrics.discussions ??
      0
  },
  { slug: Tab.INFORMATIONS, title: 'Informations' }
])

const description = computed(() => descriptionFromMarkdown(dataservice))

const discussionWellTitle = showDiscussions
  ? 'Participer aux discussions'
  : 'Voir les discussions'
const discussionWellDescription = showDiscussions
  ? 'Vous avez une question sur cette API ? Rendez-vous sur data.gouv.fr pour participer aux discussions.'
  : 'Vous avez une question sur cette API ? Rendez-vous sur data.gouv.fr pour voir les discussions.'

const openDataGouvDiscussions = () =>
  window.open(
    `${dataservice.value?.self_web_url}#/discussions`,
    'datagouv-discussion'
  )

const goToBusinessDocumentation = () => {
  window.open(dataservice.value?.business_documentation_url ?? undefined)
}

const getDatasetPage = (slug: string) => {
  return { name: 'datasets_detail', params: { item_id: slug } }
}

useMeta({
  title: () =>
    dataservice.value?.title &&
    `${capitalize(labels.singular)} - ${dataservice.value.title}`,
  description: () => dataservice.value?.description,
  canonicalUrl: () => dataservice.value?.self_web_url,
  noIndex: () => dataservice.value?.private
})
</script>

<template>
  <div class="fr-container fr-grid-row fr-grid-row--middle fr-mt-1v">
    <div class="fr-col">
      <DsfrBreadcrumb class="fr-mb-1v" :links="links" />
    </div>
  </div>
  <GenericContainer v-if="dataservice" :key="dataservice.id">
    <div class="fr-grid-row fr-grid-row--gutters fr-mt-1w fr-mb-2w">
      <div class="fr-col-12 fr-col-md-8">
        <DsfrBadge
          v-if="statusBadge"
          class="fr-mb-2v"
          :label="statusBadge.label"
          :type="statusBadge.type"
        />
        <h1 class="fr-mb-2v">{{ dataservice.title }}</h1>
        <ReadMore max-height="600">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div v-html="description"></div>
        </ReadMore>
      </div>
      <!-- Row order follows the dataservice sidebar of datagouv/cdata, which has no "Dernière mise à jour" row -->
      <MetadataSidebar class="fr-col-12 fr-col-md-4">
        <DescriptionList single-column>
          <div>
            <DescriptionListTerm>Producteur</DescriptionListTerm>
            <DescriptionListDetails>
              <SidebarOwner :object="dataservice" />
            </DescriptionListDetails>
          </div>
          <div v-if="dataservice.contact_points?.length">
            <DescriptionListTerm>Contact</DescriptionListTerm>
            <DescriptionListDetails>
              <ContactPoints :contact-points="dataservice.contact_points" />
            </DescriptionListDetails>
          </div>
          <div>
            <DescriptionListTerm>Accès</DescriptionListTerm>
            <DescriptionListDetails class="space-y-1">
              <AccessTypeBadge
                v-if="dataservice.access_type"
                :access-type="dataservice.access_type"
              />
              <template v-else>Non spécifié</template>
              <AppLink
                v-if="dataservice.authorization_request_url"
                :to="dataservice.authorization_request_url"
                external
                target="_blank"
                rel="ugc nofollow noopener"
                class="block metadata-link"
                >Faire une demande d'habilitation</AppLink
              >
            </DescriptionListDetails>
          </div>
          <div v-if="dataservice.rate_limiting">
            <DescriptionListTerm>Limite d'appels</DescriptionListTerm>
            <DescriptionListDetails>
              {{ dataservice.rate_limiting }}
            </DescriptionListDetails>
          </div>
          <div v-if="typeof dataservice.availability === 'number'">
            <DescriptionListTerm>Taux de disponibilité</DescriptionListTerm>
            <DescriptionListDetails>
              {{ dataservice.availability }}%
            </DescriptionListDetails>
          </div>
          <div>
            <DescriptionListTerm>Dernière mise à jour</DescriptionListTerm>
            <DescriptionListDetails>
              <FormattedDate :date="dataservice.metadata_modified_at" />
            </DescriptionListDetails>
          </div>
        </DescriptionList>
        <MetricsStatBoxes
          object-type="dataservice"
          :object-id="dataservice.id"
        />
      </MetadataSidebar>
    </div>

    <div
      v-if="dataservice.business_documentation_url"
      class="dataservice-well fr-grid-row fr-grid-row--middle justify-between"
    >
      <div class="fr-text--bold">Accéder à l'API</div>
      <DsfrButton
        icon="fr-icon-external-link-line"
        @click="goToBusinessDocumentation()"
      >
        Documentation métier
      </DsfrButton>
    </div>

    <div
      v-if="dataservice.machine_documentation_url"
      class="dataservice-well fr-mt-2w"
    >
      <button
        type="button"
        class="swagger-toggle"
        @click="isSwaggerOpened = !isSwaggerOpened"
      >
        <span class="fr-text--bold">Swagger</span>
        <VIconDsfr v-if="isSwaggerOpened" name="arrow-up-s-line" />
        <VIconDsfr v-else name="arrow-down-s-line" />
      </button>
      <OpenApiViewer
        v-if="isSwaggerOpened"
        :url="dataservice.machine_documentation_url"
      />
    </div>

    <TabsWithCounts
      v-model="activeIndex"
      class="fr-mt-4w"
      tab-list-name="Groupes d'attributs de l'API"
      :tabs="tabs"
    >
      <!-- Données -->
      <DsfrTabContent v-bind="tabIds(Tab.DATASETS)">
        <div id="datasets" class="fr-pb-2w">
          <h2 class="fr-mb-1v subtitle subtitle--uppercase">
            {{ `${total} jeu${total > 1 ? 'x' : ''} de données` }}
          </h2>
          <div
            class="fr-grid-row fr-grid-row--gutters fr-grid-row--middle fr-mt-2w"
          >
            <div
              v-for="dataset in datasets"
              :key="dataset.id"
              class="fr-col-12 fr-col-lg-6"
            >
              <CardComponent
                :show-description-short="false"
                :dataset="dataset"
                :dataset-url="getDatasetPage(dataset.slug)"
                :organization-url="null"
                title-tag="p"
              />
            </div>
          </div>
          <DsfrPagination
            v-if="pagination.length > 1"
            :trunc-limit="3"
            :current-page="currentPage - 1"
            :pages="pagination"
            class="fr-mt-4w"
            @update:current-page="goToPage"
          />
        </div>
      </DsfrTabContent>

      <!-- Discussions -->
      <DsfrTabContent v-bind="tabIds(Tab.DISCUSSIONS)">
        <SimpleBanner
          v-if="!pageConf.resources_tabs.discussions.create"
          type="primary"
        >
          <div class="fr-grid-row fr-grid-row--gutters fr-grid-row--middle">
            <div class="fr-col-12 fr-col-lg-8">
              <p class="fr-text--bold fr-mb-0">{{ discussionWellTitle }}</p>
              <p class="fr-text--alt fr-text--sm f-italic fr-m-0">
                {{ discussionWellDescription }}
              </p>
            </div>
            <div class="fr-col-12 fr-col-lg-4 align-right">
              <DsfrButton
                label="Voir les discussions sur data.gouv.fr"
                icon="fr-icon-external-link-line"
                size="sm"
                :icon-right="true"
                @click="openDataGouvDiscussions"
              />
            </div>
          </div>
        </SimpleBanner>
        <DiscussionsList
          v-if="showDiscussions"
          ref="discussionsList"
          :subject="dataservice"
          empty-message="Il n'y a pas encore de discussion pour cette API."
        />
      </DsfrTabContent>

      <!-- Informations -->
      <DsfrTabContent v-bind="tabIds(Tab.INFORMATIONS)">
        <!-- Same content as the DataserviceTechnicalSection of datagouv/cdata -->
        <!-- TODO: use MetadataSection from @datagouv/components-next once released (> 1.6.0, datagouv/cdata#1404) -->
        <section class="grid gap-6 py-8">
          <MetadataTitle as="h2">Informations techniques</MetadataTitle>
          <DescriptionList>
            <div>
              <DescriptionListTerm>Identifiant</DescriptionListTerm>
              <DescriptionListDetails>
                <TechnicalValue
                  :value="dataservice.id"
                  description="l'identifiant"
                />
              </DescriptionListDetails>
            </div>
            <div>
              <DescriptionListTerm>Dernière mise à jour</DescriptionListTerm>
              <DescriptionListDetails>
                <FormattedDate :date="dataservice.metadata_modified_at" />
              </DescriptionListDetails>
            </div>
            <div>
              <DescriptionListTerm>Date de création</DescriptionListTerm>
              <DescriptionListDetails>
                <FormattedDate :date="dataservice.created_at" />
              </DescriptionListDetails>
            </div>
          </DescriptionList>
        </section>
      </DsfrTabContent>
    </TabsWithCounts>
  </GenericContainer>
</template>

<style scoped>
.dataservice-well {
  color: var(--text-active-blue-france);
  border: 1px solid var(--border-active-blue-france);
  border-radius: 0.25rem;
  padding: 0.75rem;
  background-color: var(--background-alt-grey);
}

.swagger-toggle {
  width: 100%;
  min-height: 42px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
