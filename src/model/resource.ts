import type { Resource } from '@datagouv/components-next'
import type { GenericResponse } from './api'

export interface ResourceType {
  id: string
  label: string
}

export interface ResourceData {
  currentPage: number
  resources: Resource[]
  total: number
  totalWithoutFilter: number
  type: ResourceType
}

export interface ResourceResponse extends GenericResponse {
  data: Resource[]
}

// GET /api/2/datasets/resources/:rid/
export interface SingleResourceResponse {
  resource: Resource
  dataset_id: string | null
}

export type { Resource }
