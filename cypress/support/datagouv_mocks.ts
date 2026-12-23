import type {
  DatasetV2,
  DatasetV2WithFullObject
} from '@datagouv/components-next'

import { datasetFactory } from '@/fixtures/factories/datasets_factory'

export const datagouvResponseBuilder = (data: object[]) => {
  return {
    data: data.slice(0, 20),
    next_page: null,
    page: 1,
    page_size: 20,
    previous_page: null,
    total: data.length
  }
}

const datagouvUrlRegex = (
  resourceName: string,
  resourceId: string | null = null,
  queryParams: string | null = null
) => {
  return new RegExp(
    `.*data\\.gouv\\.fr/api/\\d/${resourceName}${resourceId ? `/${resourceId}` : ''}${queryParams ? `/\\?${queryParams}` : ''}.*`
  )
}

Cypress.Commands.add('mockDatagouvObjectList', (resourceName, data = []) => {
  cy.intercept('GET', datagouvUrlRegex(resourceName), {
    statusCode: 200,
    body: datagouvResponseBuilder(data)
  }).as(`get_${resourceName}_list`)
})

Cypress.Commands.add(
  'mockDatagouvObjectListWithTags',
  (resourceName, tags = [], data = []) => {
    const tagsParam = tags
      .map((tag) => `tag=${encodeURIComponent(tag)}`)
      .join('&')
    const urlPattern = new RegExp(
      `.*data\\.gouv\\.fr/api/\\d/${resourceName}.*${tagsParam}.*`
    )

    cy.intercept('GET', urlPattern, {
      statusCode: 200,
      body: datagouvResponseBuilder(data)
    }).as(`get_${resourceName}_list_with_tags_${tags.join('_')}`)
  }
)

Cypress.Commands.add(
  'mockDatagouvObject',
  (resourceName, resourceId, data = {}) => {
    cy.intercept('GET', datagouvUrlRegex(resourceName, resourceId), {
      statusCode: 200,
      body: data
    }).as(`get_${resourceName}_${resourceId}`)
  }
)

Cypress.Commands.add('mockMatomo', () => {
  cy.intercept('GET', 'https://stats.data.gouv.fr/matomo.js', {
    statusCode: 200,
    body: '// Mocked Matomo script'
  }).as('mockMatomo')
})

Cypress.Commands.add('mockTabularRows', (resourceId, rows = []) => {
  const resourcePattern = resourceId === '*' ? '[^/]+' : resourceId
  const urlRegex = new RegExp(
    `^https://tabular-api(\\.[a-z]+)?\\.data\\.gouv\\.fr/api/resources/${resourcePattern}/data/`
  )
  cy.intercept('GET', urlRegex, {
    statusCode: 200,
    body: { data: rows, links: {}, meta: { total: rows.length } }
  }).as(`get_tabular_${resourceId}_rows`)
})

Cypress.Commands.add('mockStaticDatagouv', () => {
  cy.intercept('GET', 'https://**static.data.gouv.fr/**', {
    statusCode: 200,
    body: '// Mocked static.data.gouv.fr content'
  }).as('get_static_datagouv')

  // Mock avatar API calls
  cy.intercept('GET', datagouvUrlRegex('avatars'), {
    statusCode: 200,
    body: '// Mocked avatar image',
    headers: {
      'Content-Type': 'image/png'
    }
  }).as('get_avatars')

  // Mock datagouvfr-pages content
  cy.intercept(
    'GET',
    'https://raw.githubusercontent.com/datagouv/datagouvfr-pages/**',
    {
      statusCode: 200,
      body: '// Mocked static.data.gouv.fr content'
    }
  ).as('get_datagouvfr_pages')

  // Mock gist attachments (used for images hosting by some sites)
  cy.intercept('GET', 'https://gist.github.com/user-attachments/**', {
    statusCode: 200,
    body: '// Mocked gist.github.com content'
  }).as('get_gist_attachments')

  // Mock github host images (used for hosting by some sites)
  cy.intercept(
    'GET',
    /^https:\/\/raw\.githubusercontent\.com\/.*\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i,
    {
      statusCode: 200,
      body: '// Mocked github hosted images'
    }
  ).as('get_github_images')
})

Cypress.Commands.add('mockTopicElements', (resourceId, elements = []) => {
  cy.intercept('GET', datagouvUrlRegex('topics', `${resourceId}/elements`), {
    statusCode: 200,
    body: datagouvResponseBuilder(elements)
  }).as(`get_topics_${resourceId}_elements`)
})

Cypress.Commands.add('mockSpatialLevels', () => {
  cy.intercept('GET', datagouvUrlRegex('spatial/levels'), {
    statusCode: 200,
    body: [
      { id: 'country', name: 'Pays' },
      { id: 'fr:region', name: 'Région française' },
      { id: 'fr:departement', name: 'Département français' },
      { id: 'fr:commune', name: 'Commune française' }
    ]
  }).as('get_spatial_levels')
})

Cypress.Commands.add('mockDatasetLicenses', () => {
  cy.intercept('GET', datagouvUrlRegex('datasets/licenses'), {
    statusCode: 200,
    body: []
  }).as('get_licenses')
})

Cypress.Commands.add('mockDatasetBadges', () => {
  cy.intercept('GET', datagouvUrlRegex('datasets/badges'), {
    statusCode: 200,
    body: []
  }).as('get_badges')
})

Cypress.Commands.add('mockResourceTypes', () => {
  cy.intercept('GET', datagouvUrlRegex('datasets/resource_types'), {
    statusCode: 200,
    body: [
      {
        id: 'main',
        label: 'Fichier principal'
      }
    ]
  }).as('get_resource_types')
})

Cypress.Commands.add('mockDatasetFrequencies', () => {
  cy.intercept('GET', datagouvUrlRegex('datasets/frequencies'), {
    statusCode: 200,
    body: []
  }).as('get_frequencies')
})

Cypress.Commands.add('mockSpatialGranularities', () => {
  cy.intercept('GET', datagouvUrlRegex('spatial/granularities'), {
    statusCode: 200,
    body: [
      { id: 'country', name: 'Pays' },
      { id: 'fr:region', name: 'Région française' },
      { id: 'fr:departement', name: 'Département français' },
      { id: 'fr:commune', name: 'Commune française' }
    ]
  }).as('get_spatial_granularities')
})

Cypress.Commands.add('mockSpatialZonesSuggest', () => {
  cy.intercept('GET', datagouvUrlRegex('spatial/zones/suggest'), {
    statusCode: 200,
    body: [
      {
        id: 'fr:commune:75056',
        name: 'Paris',
        code: '75056',
        level: 'fr:commune',
        population: 2161000,
        area: 105.4
      },
      {
        id: 'fr:departement:75',
        name: 'Paris',
        code: '75',
        level: 'fr:departement',
        population: 2161000,
        area: 105.4
      }
    ]
  }).as('get_spatial_zones_suggest')
})

Cypress.Commands.add('mockTagsSuggest', () => {
  cy.intercept('GET', datagouvUrlRegex('tags/suggest'), {
    statusCode: 200,
    body: [{ text: 'climat' }, { text: 'qualite-air' }]
  }).as('get_tags_suggest')
})

Cypress.Commands.add('mockSpatialZone', () => {
  // the API answers a GeoJSON feature (without geometry)
  cy.intercept('GET', datagouvUrlRegex('spatial/zone/fr:commune:75056'), {
    statusCode: 200,
    body: {
      id: 'fr:commune:75056',
      type: 'Feature',
      properties: {
        name: 'Paris',
        code: '75056',
        level: 'fr:commune',
        slug: 'paris',
        uri: 'http://id.insee.fr/geo/commune/75056'
      }
    }
  }).as('get_spatial_zone')
})

Cypress.Commands.add('mockDatasetSchemas', () => {
  cy.intercept('GET', datagouvUrlRegex('datasets/schemas'), {
    statusCode: 200,
    body: []
  }).as('get_schemas')
})

Cypress.Commands.add('mockResources', (datasetId, data = []) => {
  cy.intercept('GET', datagouvUrlRegex(`datasets/${datasetId}/resources`), {
    statusCode: 200,
    body: {
      data,
      total: data.length
    }
  }).as(`get_resources_${datasetId}`)
})

Cypress.Commands.add('mockDatasetNetworks', (datasetId, topics = []) => {
  cy.intercept(
    'GET',
    datagouvUrlRegex('topics', null, `dataset=${datasetId}`),
    {
      statusCode: 200,
      body: datagouvResponseBuilder(topics)
    }
  ).as(`get_dataset_networks_${datasetId}`)
})

Cypress.Commands.add('mockMetricsApi', (datasetId) => {
  cy.intercept(
    'GET',
    `https://metric-api.data.gouv.fr/api/datasets/data/?dataset_id__exact=${datasetId}&metric_month__sort=desc&page_size=12`,
    {
      statusCode: 200,
      body: { data: [] }
    }
  ).as(`get_metrics_${datasetId}`)
  cy.intercept(
    'GET',
    `https://metric-api.data.gouv.fr/api/datasets_total/data/?dataset_id__exact=${datasetId}`,
    {
      statusCode: 200,
      body: { data: [] }
    }
  ).as(`get_metrics_total_${datasetId}`)
})

Cypress.Commands.add('mockDataserviceMetricsApi', (dataserviceId) => {
  cy.intercept(
    'GET',
    `https://metric-api.data.gouv.fr/api/dataservices/data/?dataservice_id__exact=${dataserviceId}&metric_month__sort=desc&page_size=12`,
    {
      statusCode: 200,
      body: { data: [] }
    }
  ).as(`get_metrics_${dataserviceId}`)
  cy.intercept(
    'GET',
    `https://metric-api.data.gouv.fr/api/dataservices_total/data/?dataservice_id__exact=${dataserviceId}`,
    {
      statusCode: 200,
      body: { data: [] }
    }
  ).as(`get_metrics_total_${dataserviceId}`)
})

Cypress.Commands.add('mockSearch', (type, data = []) => {
  cy.intercept('GET', datagouvUrlRegex(`${type}/search`), {
    statusCode: 200,
    body: datagouvResponseBuilder(data)
  }).as(`search_${type}`)
})

// children list (API v2), as linked by `children.href`
Cypress.Commands.add('mockDatasetChildren', (parentId, children = []) => {
  cy.intercept(
    'GET',
    new RegExp(`.*data\\.gouv\\.fr/api/2/datasets/\\?.*parent=${parentId}.*`),
    {
      statusCode: 200,
      body: datagouvResponseBuilder(children)
    }
  ).as(`get_datasets_children_${parentId}`)
})

Cypress.Commands.add(
  'mockDatasetAndRelatedObjects',
  (
    dataset: DatasetV2 | DatasetV2WithFullObject,
    resources = [],
    dataservices = [],
    reuses = []
  ) => {
    // Update dataset.resources.total to match the resources array
    dataset.resources.total = resources.length
    cy.mockDatagouvObject('datasets', dataset.id, dataset)
    cy.mockDatagouvObject('datasets', dataset.slug, dataset)
    // Mock related APIs
    cy.mockDatasetBadges()
    cy.mockSpatialLevels()
    cy.mockDatasetLicenses()
    cy.mockResourceTypes()
    cy.mockDatasetFrequencies()
    cy.mockSpatialGranularities()
    cy.mockDatasetSchemas()
    cy.mockDatagouvObjectList('discussions', [])
    cy.mockDatagouvObjectList('reuses', reuses)
    cy.mockDatagouvObjectList('dataservices', dataservices)
    cy.mockResources(dataset.id, resources)
    cy.mockMetricsApi(dataset.id)
    cy.mockDatasetNetworks(dataset.id)
  }
)

// calls made by every site's home page, for tests that land there
Cypress.Commands.add('mockHomePage', () => {
  cy.mockMatomo()
  cy.mockStaticDatagouv()
  // some site home pages use Grist (eg culture), loosely mock records fetching
  cy.mockGristRecords('*')
  // some site home pages fetch topics (eg ecospheres)
  cy.mockDatagouvObjectList('topics', [])
  // some site home pages fetch tabular data, datasets by id or slug and resources (eg justice)
  cy.mockTabularRows('*')
  // a single dataset only: not dataset lists, search or sub-paths like resources
  cy.mockDatagouvObject(
    'datasets',
    '(?!search/)[^/?]+/?(\\?.*)?$',
    datasetFactory.one()
  )
  cy.mockDatagouvObject('datasets/resources', '[^/]+', {
    resource: { url: 'https://static.data.gouv.fr/resources/mock.geojson' }
  })
  cy.intercept('GET', 'https://static.data.gouv.fr/resources/mock.geojson', {
    statusCode: 200,
    body: { type: 'FeatureCollection', features: [] }
  })
})
