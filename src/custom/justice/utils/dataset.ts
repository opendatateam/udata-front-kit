import type { DatasetV2WithFullObject } from '@datagouv/components-next'

import { useDatasetStore } from '@/store/DatasetStore'

const pending = new Map<string, Promise<DatasetV2WithFullObject | null>>()

// shares one in-flight request between source blocks loading the same dataset
export function loadDataset(
  datasetId: string
): Promise<DatasetV2WithFullObject | null> {
  let promise = pending.get(datasetId)
  if (!promise) {
    promise = useDatasetStore()
      // authenticated: datasets may still be private
      .load(datasetId, { toasted: false, authenticated: true })
      .catch(() => {
        pending.delete(datasetId)
        return null
      })
    pending.set(datasetId, promise)
  }
  return promise
}
