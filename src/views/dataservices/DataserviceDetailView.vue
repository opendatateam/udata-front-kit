<script setup lang="ts">
import type { DatasetV2 } from '@datagouv/components-next'
import { DatasetCard, ReadMore, SimpleBanner } from '@datagouv/components-next'
import { capitalize } from 'vue'

import ContactPoints from '@/components/datasets/ContactPoints.vue'
import DiscussionsList from '@/components/DiscussionsList.vue'
import GenericContainer from '@/components/GenericContainer.vue'
import MetricsStatBoxes from '@/components/MetricsStatBoxes.vue'
import SidebarItem from '@/components/SidebarItem.vue'
import SidebarList from '@/components/SidebarList.vue'
import SidebarOwner from '@/components/SidebarOwner.vue'
import TabsWithCounts from '@/components/TabsWithCounts.vue'
import VIconDsfr from '@/components/VIconDsfr.vue'
import type { BreadcrumbItem } from '@/model/breadcrumb'
import { useCurrentPageConf, useRouteItem } from '@/router/utils'
import { useDataserviceStore } from '@/store/DataserviceStore'
import { descriptionFromMarkdown, formatDate } from '@/utils'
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
      <div class="fr-col-12 fr-col-md-4">
        <SidebarList>
          <!-- Producer -->
          <SidebarItem id="producer" term="Producteur">
            <SidebarOwner :object="dataservice" />
          </SidebarItem>
          <!-- contact points -->
          <SidebarItem
            v-if="dataservice.contact_points?.length"
            id="attributions"
            term="Contact"
          >
            <ContactPoints :contact-points="dataservice.contact_points" />
          </SidebarItem>
          <!-- last update -->
          <SidebarItem term="Dernière mise à jour">
            {{ formatDate(dataservice.metadata_modified_at, 'short') }}
          </SidebarItem>
          <!-- rate limiting -->
          <SidebarItem v-if="dataservice.rate_limiting" term="Limite d'appels">
            {{ dataservice.rate_limiting }}
          </SidebarItem>
          <!-- availability -->
          <SidebarItem term="Taux de disponibilité">
            <template v-if="dataservice.availability">
              {{ dataservice.availability }}%
            </template>
            <template v-else>Non communiqué</template>
          </SidebarItem>
          <!-- access_type -->
          <SidebarItem term="Accès">
            <DsfrBadge
              v-if="dataservice.access_type === 'open'"
              type="success"
              label="Ouvert"
              class="fr-mb-1v"
              :no-icon="true"
            ></DsfrBadge>
            <DsfrBadge
              v-if="dataservice.access_type === 'open_with_account'"
              type="warning"
              label="Ouvert avec compte"
              class="fr-mb-1v"
              :no-icon="true"
            ></DsfrBadge>
            <DsfrBadge
              v-if="dataservice.access_type === 'restricted'"
              type="warning"
              label="Restreint"
              class="fr-mb-1v"
              :no-icon="true"
            ></DsfrBadge>
            <div v-if="dataservice.authorization_request_url" class="fr-mt-0">
              <a
                :href="dataservice.authorization_request_url"
                rel="ugc nofollow noopener"
                target="_blank"
                class="fr-text--sm fr-link"
                >Faire une demande d'habilitation</a
              >
            </div>
          </SidebarItem>
        </SidebarList>
        <!-- metrics -->
        <MetricsStatBoxes
          object-type="dataservice"
          :object-id="dataservice.id"
        />
      </div>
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
        <div class="fr-pb-3w">
          <h2 class="fr-mb-3w subtitle subtitle--uppercase">
            Informations techniques
          </h2>
          <div class="metadata-list fr-text--sm fr-m-0">
            <div class="fr-grid-row">
              <div class="fr-mb-3w fr-col-12 fr-col-md-6">
                <h3 class="subtitle fr-mb-2v">Création</h3>
                <div class="fr-text--sm fr-m-0">
                  {{ formatDate(dataservice.created_at) }}
                </div>
              </div>
              <div class="fr-mb-3w fr-col-12 fr-col-md-6">
                <h3 class="subtitle fr-mb-2v">ID</h3>
                <div class="fr-text--sm fr-m-0">{{ dataservice.id }}</div>
              </div>
              <div class="fr-mb-3w fr-col-12 fr-col-md-6">
                <h3 class="subtitle fr-mb-2v">Dernière mise à jour</h3>
                <div class="fr-text--sm fr-m-0">
                  {{ formatDate(dataservice.metadata_modified_at) }}
                </div>
              </div>
            </div>
          </div>
        </div>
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
