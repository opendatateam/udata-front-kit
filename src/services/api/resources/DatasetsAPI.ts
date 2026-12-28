import type { CustomParams } from '@/model/api'
import type { DatasetV2Response } from '@/model/dataset'
import type { ResourceResponse, SingleResourceResponse } from '@/model/resource'
import DatagouvfrAPI from '@/services/api/DatagouvfrAPI'

export default class DatasetsAPI extends DatagouvfrAPI {
  endpoint = 'datasets'

  /**
   * Get resources for a dataset
   */
  async getResourcesForDataset(
    datasetId: string,
    page: number = 1,
    pageSize: number = 10,
    type: string | null = null,
    q: string | null = null
  ): Promise<ResourceResponse> {
    const url = `${this.url()}/${datasetId}/resources/`
    return await this.request({
      url,
      method: 'get',
      params: {
        q,
        page,
        type,
        page_size: pageSize
      }
    })
  }

  /**
   * Get a resource and its dataset id, from the resource id only (API v2)
   */
  async getResource(
    resourceId: string,
    params: CustomParams = {}
  ): Promise<SingleResourceResponse> {
    return await this.request({
      url: `${this.url()}/resources/${resourceId}/`,
      method: 'get',
      toasted: true,
      ...params
    })
  }

  /**
   * Get children of a dataset (API v2)
   */
  async getChildrenForDataset(
    parentId: string,
    page: number = 1,
    pageSize: number = 10,
    params: CustomParams = {}
  ): Promise<DatasetV2Response> {
    return await this.request({
      url: `${this.url()}/`,
      method: 'get',
      params: {
        parent: parentId,
        page,
        page_size: pageSize
      },
      ...params
    })
  }

  /**
   * Get datasets for an organization
   */
  async getDatasetsForOrganization(
    orgId: string,
    page?: number,
    sort?: string
  ): Promise<DatasetV2Response> {
    const url = `${this.url()}/search/`
    return await this.request({
      url,
      method: 'get',
      params: {
        organization: orgId,
        page,
        sort,
        page_size: 21
      }
    })
  }
}
