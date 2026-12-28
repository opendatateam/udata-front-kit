<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

import {
  DatasetCard,
  Pagination,
  type DatasetV2
} from '@datagouv/components-next'

import BlankState from '@/components/BlankState.vue'
import { useCurrentPageConf } from '@/router/utils'
import DatasetsAPI from '@/services/api/resources/DatasetsAPI'
import { useLabels } from '@/utils/labels'

const props = defineProps({
  datasetId: {
    type: String,
    required: true
  }
})

const { pageKey, pageConf } = useCurrentPageConf()
const labels = useLabels(pageConf.labels)
const datasetsAPI = new DatasetsAPI({ version: 2 })

const children = ref<DatasetV2[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 10
const loadError = ref(false)

// authenticated: lets a logged-in user see private children they can read
async function fetchChildren() {
  try {
    const response = await datasetsAPI.getChildrenForDataset(
      props.datasetId,
      page.value,
      pageSize,
      { authenticated: true }
    )
    children.value = response.data
    total.value = response.total
    loadError.value = false
  } catch (error) {
    console.error('Failed to fetch dataset children', error)
    loadError.value = true
  }
}

watch(page, fetchChildren)

onMounted(fetchChildren)
</script>

<template>
  <BlankState
    v-if="loadError"
    image="/static/blank_state/file.svg"
    :message="`Une erreur est survenue lors du chargement des ${labels.plural} enfants.`"
  />
  <div v-else-if="total > 0">
    <ul class="fr-px-0" role="list">
      <li v-for="child in children" :key="child.id" class="fr-py-1w">
        <DatasetCard
          :dataset="child"
          :dataset-url="{
            name: `${pageKey}_detail`,
            params: { item_id: child.slug }
          }"
          :organization-url="null"
          title-tag="p"
        />
      </li>
    </ul>
    <Pagination
      v-if="total > pageSize"
      class="fr-mt-3w"
      :page="page"
      :page-size="pageSize"
      :total-results="total"
      @change="(p: number) => (page = p)"
    />
  </div>
</template>
