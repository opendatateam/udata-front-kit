<script lang="ts" setup>
import {
  DatasetCard,
  type DatasetV2,
  type DatasetV2WithFullObject
} from '@datagouv/components-next'
import type { TitleTag } from '@gouvminint/vue-dsfr'
import { computed, onMounted, provide, ref } from 'vue'

import {
  CARD_TITLE_YEAR,
  fillTitleYear
} from '@/custom/justice/utils/cardTitle'
import { loadDataset } from '@/custom/justice/utils/dataset'
import { useDatasetStore } from '@/store/DatasetStore'
import { fromMarkdown } from '@/utils'
import { Tab } from '@/utils/tabs'

const props = defineProps<{
  title?: string
  // 2 when the card sits directly under a page title
  level?: 2 | 3 | 4
  // id of the sources accordion, which is left out without it
  sourceId?: string
  source?: string
  datasetId?: string
  resourceId?: string
  // short text for readers under the chart
  caption?: string
  // team notes on the chart's choices, in markdown
  notes?: string
}>()

const dataset = ref<DatasetV2WithFullObject | null>(null)
const resourceDescription = ref<string | null>(null)
const titleLevel = computed(() => props.level ?? 3)

// year sent by the chart, for a title with `{annee}`
const titleYear = ref<number>()
provide(CARD_TITLE_YEAR, (year) => (titleYear.value = year))
const displayedTitle = computed(() =>
  props.title ? fillTitleYear(props.title, titleYear.value) : undefined
)

const descriptionHtml = computed(
  () => fromMarkdown(resourceDescription.value).html
)

const notesHtml = computed(() =>
  props.notes ? fromMarkdown(props.notes).html : null
)

const datasetUrl = computed(() =>
  dataset.value
    ? {
        name: 'datasets_detail',
        params: { item_id: dataset.value.slug, tab: Tab.FILES },
        query: { resource_id: props.resourceId }
      }
    : undefined
)

const datasetForCard = computed((): DatasetV2 | null => {
  if (!dataset.value) return null
  // FIXME: DatasetCard should accept DatasetV2WithFullObject — upstream bug in @datagouv/components-next
  // @ts-expect-error dataset prop is typed as Dataset | DatasetV2, not DatasetV2WithFullObject
  return dataset.value
})

onMounted(async () => {
  // without an explicit source text, falls back to the resource's own description
  if (!props.source && props.resourceId) {
    useDatasetStore()
      .loadResource(props.resourceId, {
        toasted: false,
        // authenticated: the resource's dataset may still be private
        authenticated: true
      })
      .then((meta) => {
        resourceDescription.value = meta.resource?.description ?? null
      })
      .catch((err: unknown) =>
        console.error('Failed to load resource description:', err)
      )
  }
  if (props.datasetId) dataset.value = await loadDataset(props.datasetId)
})
</script>

<template>
  <article class="panel fr-p-3w">
    <component :is="`h${titleLevel}`" v-if="title" class="viz-title">
      {{ displayedTitle }}
    </component>
    <slot />
    <p v-if="caption" class="caption fr-text--xs fr-mt-1w fr-mb-0">
      {{ caption }}
    </p>
    <div v-if="sourceId" class="sources fr-pt-2w">
      <DsfrAccordion
        v-if="notesHtml"
        :id="`${sourceId}-notes`"
        title="🚧 Notes de développement"
        :title-tag="`h${titleLevel + 1}` as TitleTag"
      >
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div v-html="notesHtml" />
      </DsfrAccordion>
      <DsfrAccordion
        :id="sourceId"
        title="Sources et description"
        :title-tag="`h${titleLevel + 1}` as TitleTag"
      >
        <slot name="source">
          <p v-if="source">{{ source }}</p>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div v-else-if="descriptionHtml" v-html="descriptionHtml" />
        </slot>
        <DatasetCard
          v-if="datasetForCard && datasetUrl"
          class="fr-mt-2w"
          :dataset="datasetForCard"
          :dataset-url="datasetUrl"
          :organization-url="null"
        />
      </DsfrAccordion>
    </div>
  </article>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: var(--background-default-grey);
  border: 1px solid var(--border-default-grey);
}

.viz-title {
  font-size: 1.25rem;
  text-wrap: balance;
}

.caption {
  color: var(--text-mention-grey);
}

.sources {
  margin-top: auto;
}
</style>
