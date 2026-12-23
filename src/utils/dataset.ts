import type {
  DatasetParentRef,
  ExtendedDatasetV2WithFullObject
} from '@/model/dataset'
import DatasetsAPI from '@/services/api/resources/DatasetsAPI'
import { useDatasetStore } from '@/store/OrganizationDatasetStore'
import type {
  DatasetV2WithFullObject,
  TranslatedBadge
} from '@datagouv/components-next'

const datasetsApiv2 = new DatasetsAPI({ version: 2 })

export const getParentDataset = (
  dataset: DatasetV2WithFullObject | undefined
): DatasetParentRef | undefined =>
  (dataset as ExtendedDatasetV2WithFullObject | undefined)?.parent ?? undefined

// 0 when the API does not expose children yet
const getChildrenTotal = (
  dataset: DatasetV2WithFullObject | undefined
): number =>
  (dataset as ExtendedDatasetV2WithFullObject | undefined)?.children?.total ?? 0

// `children.total` also counts hidden children, so it only tells whether to ask the list
export const useVisibleChildrenTotal = (
  dataset: Ref<DatasetV2WithFullObject | undefined>
): Ref<number> => {
  const total = ref(0)
  watch(
    () => dataset.value?.id,
    async (id) => {
      total.value = 0
      if (!id || getChildrenTotal(dataset.value) === 0) return
      try {
        const response = await datasetsApiv2.getChildrenForDataset(id, 1, 1, {
          authenticated: true
        })
        // ignores a response for a dataset navigated away from
        if (dataset.value?.id === id) total.value = response.total
      } catch (error) {
        console.error('Failed to fetch dataset children', error)
      }
    },
    { immediate: true }
  )
  return total
}

// DOI minted by data.gouv.fr, else the one declared by the harvest source
export const getDatasetDoi = (
  dataset: ExtendedDatasetV2WithFullObject
): string | null => dataset.doi ?? dataset.harvest?.doi ?? null

// DOI eligibility: public dataset published by an organization
export const canRequestDoi = (dataset: DatasetV2WithFullObject): boolean =>
  !!dataset.organization &&
  !dataset.private &&
  !dataset.deleted &&
  !dataset.archived

export const useBadges = (
  dataset: Ref<DatasetV2WithFullObject | undefined>
): Ref<TranslatedBadge[]> => {
  const datasetStore = useDatasetStore()
  const badges = ref<TranslatedBadge[]>([])
  watch(
    dataset,
    async () => {
      if (dataset.value) {
        const badgeLabels = await datasetStore.getBadges()
        badges.value = dataset.value.badges.flatMap((b) => {
          const label = badgeLabels[b.kind]
          return label ? [{ kind: b.kind, label }] : []
        })
      }
    },
    { immediate: true }
  )
  return badges
}
