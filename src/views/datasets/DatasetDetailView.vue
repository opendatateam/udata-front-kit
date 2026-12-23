<script setup lang="ts">
import { ReadMore, SimpleBanner } from '@datagouv/components-next'
import { capitalize, computed, ref, useTemplateRef } from 'vue'

import DiscussionsList from '@/components/DiscussionsList.vue'
import GenericContainer from '@/components/GenericContainer.vue'
import TabsWithCounts from '@/components/TabsWithCounts.vue'
import VIconDsfr from '@/components/VIconDsfr.vue'
import DatasetAddToTopicModal from '@/components/datasets/DatasetAddToTopicModal.vue'
import DatasetChildrenList from '@/components/datasets/DatasetChildrenList.vue'
import DatasetDataservicesList from '@/components/datasets/DatasetDataservicesList.vue'
import DatasetInformationPanel from '@/components/datasets/DatasetInformationPanel.vue'
import DatasetReusesList from '@/components/datasets/DatasetReusesList.vue'
import DatasetSidebar from '@/components/datasets/DatasetSidebar.vue'
import ExtendedInformationPanel from '@/components/datasets/ExtendedInformationPanel.vue'
import ResourcesTabContent from '@/components/datasets/ResourcesTabContent.vue'
import config from '@/config'
import type { BreadcrumbItem } from '@/model/breadcrumb'
import { useCurrentPageConf, useRouteItem } from '@/router/utils'
import { useDatasetStore } from '@/store/DatasetStore'
import { useResourceStore } from '@/store/ResourceStore'
import { useUserStore } from '@/store/UserStore'
import { descriptionFromMarkdown } from '@/utils'
import { useDatasetsConf, usePageConf } from '@/utils/config'
import { getParentDataset, useVisibleChildrenTotal } from '@/utils/dataset'
import { useResourceExplorer } from '@/utils/explorer'
import { useLabels } from '@/utils/labels'
import { getStatusBadge } from '@/utils/objectStatus'
import type { OgcLayerInfo } from '@/utils/ogcServices'
import { fetchAllOgcResources } from '@/utils/ogcServices'
import { openInQgis } from '@/utils/qgis'
import { useMeta } from '@/utils/seo'
import { Tab, tabIds, useRoutedTabs } from '@/utils/tabs'

const datasetStore = useDatasetStore()
const resourceStore = useResourceStore()
const userStore = useUserStore()

const ogcLayerInfo = ref(new Map<string, OgcLayerInfo[]>())

const computeOgcInfo = async (datasetId: string) => {
  if (!config.website.datasets.open_in_qgis) return
  const results = await fetchAllOgcResources((page) =>
    resourceStore.fetchDatasetResources(datasetId, { page })
  )
  if (results.length > 0) {
    ogcLayerInfo.value.set(datasetId, results)
  }
}

const handleOpenInQgis = async () => {
  if (!dataset.value) return
  try {
    await openInQgis(dataset.value.id, dataset.value.title, ogcLayerInfo.value)
  } catch (error) {
    console.error('Failed to open in QGIS:', error)
    alert("Une erreur est survenue lors de l'ouverture dans QGIS.")
  }
}

// authenticated: lets a logged-in user see private datasets they can read
const datasetIdOrSlug = useRouteItem(
  (idOrSlug) =>
    datasetStore.load(idOrSlug, {
      toasted: false,
      redirectNotFound: true,
      authenticated: true
    }),
  {
    onLoaded: (loaded) => {
      computeOgcInfo(loaded.id).catch((err) =>
        console.error('Failed to compute OGC info:', err)
      )
    },
    replaceWithSlug: true
  }
)

const { pageKey, pageConf } = useCurrentPageConf()
const showDiscussions = pageConf.resources_tabs.discussions.display

const datasetsConf = useDatasetsConf()
const topicPageKey = datasetsConf.add_to_topic?.page
const topicPageConf = topicPageKey ? usePageConf(topicPageKey) : null
const labels = useLabels(pageConf.labels)
const topicLabels = topicPageConf ? useLabels(topicPageConf.labels) : null
const { enabled: resourceExplorerEnabled } = useResourceExplorer()

const canEdit = computed(() => {
  return pageConf.editable && userStore.hasEditPermissions(dataset.value)
})
const canAddToTopic = computed(() => {
  return (
    topicPageConf &&
    topicPageKey &&
    userStore.loggedIn &&
    userStore.canAddTopic(topicPageKey)
  )
})

const dataset = computed(() => datasetStore.get(datasetIdOrSlug.value))

const parentDataset = computed(() => getParentDataset(dataset.value))
const childrenTotal = useVisibleChildrenTotal(dataset)
// a dataset without files that only groups children skips the files tab
const showFiles = computed(
  () => (dataset.value?.resources.total ?? 0) > 0 || childrenTotal.value === 0
)

const statusBadge = computed(
  () => dataset.value && getStatusBadge(dataset.value)
)

const showAddToTopicModal = ref(false)

const links = computed(() => {
  const breadcrumbs: BreadcrumbItem[] = [{ to: '/', text: 'Accueil' }]
  breadcrumbs.push({
    to: pageConf.list_all === true ? { name: pageKey || 'datasets' } : '',
    text: pageConf.breadcrumb_title || pageConf.title
  })
  breadcrumbs.push({ to: '', text: dataset.value?.title ?? '' })
  return breadcrumbs
})

const discussionsList =
  useTemplateRef<InstanceType<typeof DiscussionsList>>('discussionsList')

const { tabs, activeIndex } = useRoutedTabs(() => [
  {
    slug: Tab.FILES,
    title: 'Fichiers',
    count: dataset.value?.resources.total ?? 0,
    visible: showFiles.value
  },
  {
    slug: Tab.CHILDREN,
    title: `${capitalize(labels.plural)} enfants`,
    count: childrenTotal.value,
    visible: childrenTotal.value > 0
  },
  {
    slug: Tab.REUSES_AND_DATASERVICES,
    title: 'Réutilisations et API',
    count:
      (dataset.value?.metrics.reuses ?? 0) +
      (dataset.value?.metrics.dataservices ?? 0)
  },
  {
    slug: Tab.DISCUSSIONS,
    title: 'Discussions',
    count:
      discussionsList.value?.total ?? dataset.value?.metrics.discussions ?? 0
  },
  { slug: Tab.INFORMATIONS, title: 'Informations' }
])

const description = computed(() => descriptionFromMarkdown(dataset))

const discussionWellTitle = showDiscussions
  ? 'Participer aux discussions'
  : 'Voir les discussions'
const discussionWellDescription = showDiscussions
  ? 'Vous avez une question sur ce jeu de données ? Rendez-vous sur data.gouv.fr pour participer aux discussions.'
  : 'Vous avez une question sur ce jeu de données ? Rendez-vous sur data.gouv.fr pour voir les discussions.'

const openDataGouvDiscussions = () =>
  window.open(`${dataset.value?.page}#/discussions`, 'datagouv-discussion')

const goToEdit = () => {
  if (!dataset.value) return
  window.location.href = `${config.datagouvfr.base_url}/admin/datasets/${dataset.value.id}/`
}

const goToExplore = () => {
  if (!exploreUrl.value) return
  window.open(exploreUrl.value, '_blank')
}

const exploreUrl = computed(() => {
  if (!dataset.value) return null
  const resourceData = resourceStore.data[dataset.value.id]
  const mainResources = resourceData?.find((rd) => rd.type.id === 'main')
  return (
    mainResources?.resources.find((r) => r.preview_url)?.preview_url ?? null
  )
})

useMeta({
  title: () =>
    dataset.value?.title &&
    `${capitalize(labels.singular)} - ${dataset.value.title}`,
  description: () => dataset.value?.description,
  canonicalUrl: () => dataset.value?.page,
  noIndex: () => dataset.value?.private
})
</script>

<template>
  <div class="fr-container fr-grid-row fr-grid-row--middle fr-mt-1v">
    <div class="fr-col">
      <DsfrBreadcrumb class="fr-mb-1v" :links="links" />
    </div>
    <div
      v-if="
        dataset &&
        (canEdit || canAddToTopic || (exploreUrl && !resourceExplorerEnabled))
      "
      class="fr-col-auto fr-grid-row fr-grid-row--middle flex-gap"
    >
      <!-- add dataset to topic (if enabled) -->
      <template v-if="canAddToTopic && topicPageConf">
        <DsfrButton
          secondary
          size="sm"
          :label="`Ajouter à ${topicLabels!.articles.un} ${topicLabels!.singular}`"
          icon="fr-icon-file-add-line"
          @click="showAddToTopicModal = true"
        />
        <DatasetAddToTopicModal
          v-if="showAddToTopicModal"
          v-model:show="showAddToTopicModal"
          :topic-page-key="datasetsConf.add_to_topic?.page || 'topics'"
          :dataset="dataset"
        />
      </template>
      <DsfrButton
        v-if="exploreUrl && !resourceExplorerEnabled"
        size="sm"
        label="Explorer les données"
        icon="fr-icon-table-line"
        target="_blank"
        @click="goToExplore"
      />
      <DsfrButton
        v-if="canEdit"
        secondary
        size="sm"
        label="Modifier"
        icon="fr-icon-pencil-line"
        @click="goToEdit"
      />
    </div>
  </div>
  <GenericContainer v-if="dataset" :key="dataset.id">
    <div class="fr-grid-row fr-grid-row--gutters fr-mt-1w">
      <div class="fr-col-12 fr-col-md-8">
        <DsfrBadge
          v-if="statusBadge"
          class="fr-mb-2v"
          :label="statusBadge.label"
          :type="statusBadge.type"
        />
        <h1 class="fr-mb-2v">{{ dataset.title }}</h1>
        <DsfrCallout v-if="parentDataset" class="fr-mb-4v">
          <p>
            Ce jeu de données est lié à un jeu de données parent :
            <RouterLink
              :to="{
                name: `${pageKey}_detail`,
                params: { item_id: parentDataset.id }
              }"
              >{{ parentDataset.title }}</RouterLink
            >.
          </p>
        </DsfrCallout>
        <ReadMore max-height="600">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div v-html="description"></div>
        </ReadMore>
      </div>
      <DatasetSidebar :dataset="dataset" />
    </div>

    <TabsWithCounts
      v-model="activeIndex"
      class="fr-mt-2w"
      tab-list-name="Groupes d'attributs du jeu de données"
      :tabs="tabs"
    >
      <!-- Fichiers -->
      <DsfrTabContent v-if="showFiles" v-bind="tabIds(Tab.FILES)">
        <ResourcesTabContent :dataset="dataset" />
        <div v-if="ogcLayerInfo.has(dataset.id)" class="fr-mt-2w">
          <DsfrButton
            secondary
            size="sm"
            icon="fr-icon-road-map-line"
            class="test__open_dataset_in_qgis_btn"
            @click="handleOpenInQgis"
          >
            Ouvrir dans QGIS (WFS/WMS)
          </DsfrButton>
        </div>
      </DsfrTabContent>

      <!-- Jeux de données enfants -->
      <DsfrTabContent v-if="childrenTotal > 0" v-bind="tabIds(Tab.CHILDREN)">
        <SimpleBanner v-if="!showFiles" type="primary" class="fr-mb-2w">
          <p class="fr-m-0">
            <VIconDsfr name="info-line" class="fr-mr-1v" />
            {{ capitalize(labels.articles.ce) }} {{ labels.singular }} ne
            contient pas de fichiers : ses données sont disponibles dans
            {{
              childrenTotal > 1
                ? `les ${labels.plural}`
                : `${labels.articles.le} ${labels.singular}`
            }}
            {{
              childrenTotal > 1 ? 'enfants ci-dessous' : 'enfant ci-dessous'
            }}.
          </p>
        </SimpleBanner>
        <DatasetChildrenList :dataset-id="dataset.id" />
      </DsfrTabContent>

      <!-- Réutilisations et API -->
      <DsfrTabContent v-bind="tabIds(Tab.REUSES_AND_DATASERVICES)">
        <DatasetDataservicesList :dataset-id="dataset.id" />
        <DatasetReusesList :dataset-id="dataset.id" />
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
          :subject="dataset"
        />
      </DsfrTabContent>

      <!-- Informations -->
      <DsfrTabContent v-bind="tabIds(Tab.INFORMATIONS)">
        <div class="divide-y">
          <ExtendedInformationPanel
            v-if="
              config.website.datasets.show_extended_information_panel && dataset
            "
            :dataset="dataset"
          />
          <DatasetInformationPanel :dataset="dataset" />
        </div>
      </DsfrTabContent>
    </TabsWithCounts>
  </GenericContainer>
</template>
