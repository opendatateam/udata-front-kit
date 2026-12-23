import { datasetFactory } from '@/fixtures/factories/datasets_factory'
import { discussionFactory } from '@/fixtures/factories/discussions_factory'
import { resourceFactory } from '@/fixtures/factories/resources_factory'
import type { DatasetV2 } from '@datagouv/components-next'

const NETWORKS = Cypress.expose('siteConfig').networks
const SIMM_TOPIC_ID: string =
  NETWORKS?.entries?.simm?.pages.datasets.universe_query.topic

describe('Dataset Detail View - Networks (univers)', () => {
  let dataset: DatasetV2

  // networks can be disabled per environment (e.g. prod)
  before(function () {
    if (!NETWORKS) this.skip()
  })

  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
    dataset = datasetFactory.one()
    cy.mockDatasetAndRelatedObjects(dataset)
  })

  it('displays the network block when the dataset belongs to a SIF network', () => {
    cy.mockDatasetNetworks(dataset.id, [
      {
        id: SIMM_TOPIC_ID,
        name: 'Univers SIMM',
        slug: 'univers-simm',
        tags: ['ecospheres', 'ecospheres-networks', 'simm']
      }
    ])

    cy.visit(`/datasets/${dataset.slug}`)
    cy.wait(`@get_datasets_${dataset.slug}`)
    cy.wait(`@get_dataset_networks_${dataset.id}`)

    cy.contains('dt', 'Réseau').should('be.visible')
    cy.contains('Milieu Marin France').should(
      'have.attr',
      'href',
      '/contributors/simm'
    )
  })

  it('does not display the network block when the dataset belongs to no network', () => {
    cy.visit(`/datasets/${dataset.slug}`)
    cy.wait(`@get_datasets_${dataset.slug}`)
    cy.wait(`@get_dataset_networks_${dataset.id}`)

    cy.contains('dt', 'Réseau').should('not.exist')
  })
})

describe('Dataset Page - Tab counts', () => {
  it('should show distinct counts on each tab', () => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()

    const testDataset = datasetFactory.one({
      overrides: {
        metrics: {
          discussions: 7,
          discussions_open: 0,
          reuses: 3,
          dataservices: 2,
          followers: 0,
          views: 0,
          resources_downloads: 0
        }
      }
    })

    cy.mockDatasetAndRelatedObjects(testDataset, resourceFactory.many(4))
    // Differs from metrics.discussions: the tab shows the loaded list's total
    cy.mockDatagouvObjectList('discussions', discussionFactory.many(2))

    cy.visit(`/datasets/${testDataset.slug}`)
    cy.wait(`@get_datasets_${testDataset.slug}`)

    cy.contains('button', 'Fichiers (4)').should('be.visible')
    cy.contains('button', 'Réutilisations et API (5)').should('be.visible')
    cy.contains('button', 'Discussions (2)').should('be.visible')
    cy.contains('button', 'Informations')
      .find('sup.tab-count')
      .should('not.exist')
  })
})

describe('Dataset Page - Keywords', () => {
  it('should link keywords to the local datasets list filtered by tag', () => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()

    const dataset = datasetFactory.one({
      overrides: { tags: ['climat', 'qualite-air'] }
    })
    cy.mockDatasetAndRelatedObjects(dataset)

    cy.visit(`/datasets/${dataset.slug}`)
    cy.wait(`@get_datasets_${dataset.slug}`)
    cy.contains('button', 'Informations').click()

    dataset.tags?.forEach((tag) => {
      cy.contains('a', tag).should('have.attr', 'href', `/datasets?tag=${tag}`)
    })
  })
})

describe('Dataset Page - Parent and children', () => {
  const parentRef = (dataset: DatasetV2) => ({
    id: dataset.id,
    title: dataset.title,
    acronym: null,
    page: dataset.page,
    uri: `https://www.data.gouv.fr/api/1/datasets/${dataset.id}/`,
    class: 'Dataset'
  })

  const childrenRef = (dataset: DatasetV2, total: number) => ({
    rel: 'subsection',
    href: `https://www.data.gouv.fr/api/2/datasets/?parent=${dataset.id}&page=1&page_size=50`,
    type: 'GET',
    total
  })

  // `children.total` counts hidden children too, the list only returns visible ones
  const buildParent = (childrenTotal: number) => {
    const parent = datasetFactory.one({
      overrides: { title: 'Catalogue parent' }
    })
    return { ...parent, children: childrenRef(parent, childrenTotal) }
  }

  const buildChildren = (count: number) =>
    datasetFactory.many(count).map((child, index) => ({
      ...child,
      title: `Jeu de données enfant ${index + 1}`
    }))

  const visit = (
    dataset: DatasetV2,
    { resources = [] as object[], children = [] as object[] } = {}
  ) => {
    cy.mockDatasetAndRelatedObjects(dataset, resources)
    cy.mockDatasetChildren(dataset.id, children)
    cy.visit(`/datasets/${dataset.id}`)
    cy.wait(`@get_datasets_${dataset.id}`)
    cy.get('h1').should('contain', dataset.title)
  }

  const childrenTab = () => cy.contains('[role="tab"]', 'enfants')

  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
  })

  it('should link to the parent dataset', () => {
    const parent = datasetFactory.one({
      overrides: { title: 'Catalogue parent' }
    })
    const child = { ...datasetFactory.one(), parent: parentRef(parent) }
    visit(child)

    cy.contains('.fr-callout', 'lié à un jeu de données parent')
      .find('a')
      .should('contain', parent.title)
      .and('have.attr', 'href')
      .and('include', parent.id)
  })

  it('should navigate to the parent dataset', () => {
    const parent = datasetFactory.one({
      overrides: { title: 'Catalogue parent' }
    })
    const child = { ...datasetFactory.one(), parent: parentRef(parent) }
    cy.mockDatasetAndRelatedObjects(parent)
    visit(child)

    cy.get('.fr-callout').contains('a', parent.title).click()

    // the link targets the id, replaced by the slug once loaded
    cy.location('pathname').should('eq', `/datasets/${parent.slug}`)
    cy.get('h1').should('contain', parent.title)
    cy.contains('lié à un jeu de données parent').should('not.exist')
  })

  it('should not display the parent callout without a parent', () => {
    const dataset = { ...datasetFactory.one(), parent: null }
    visit(dataset)

    cy.contains('lié à un jeu de données parent').should('not.exist')
  })

  it('should open on the children tab when the dataset has no files', () => {
    const parent = buildParent(2)
    const children = buildChildren(2)
    visit(parent, { children })
    cy.wait(`@get_datasets_children_${parent.id}`)

    cy.contains('[role="tab"]', 'Fichiers').should('not.exist')
    childrenTab()
      .should('have.attr', 'aria-selected', 'true')
      .and('contain', '(2)')
    cy.contains('ne contient pas de fichiers').should('be.visible')
    children.forEach((child) => cy.contains(child.title).should('be.visible'))
  })

  it('should keep the files tab first when the dataset has files', () => {
    const parent = buildParent(2)
    visit(parent, {
      resources: resourceFactory.many(1),
      children: buildChildren(2)
    })
    cy.wait(`@get_datasets_children_${parent.id}`)

    cy.contains('[role="tab"]', 'Fichiers').should(
      'have.attr',
      'aria-selected',
      'true'
    )
    childrenTab().should('contain', '(2)').click()
    cy.contains('Jeu de données enfant 1').should('be.visible')
    cy.contains('ne contient pas de fichiers').should('not.exist')
  })

  it('should count only the children visible in the list', () => {
    const parent = buildParent(3)
    visit(parent, { children: buildChildren(1) })
    cy.wait(`@get_datasets_children_${parent.id}`)

    childrenTab().should('contain', '(1)')
  })

  it('should hide the children tab when no child is visible', () => {
    const parent = buildParent(2)
    visit(parent)
    cy.wait(`@get_datasets_children_${parent.id}`)

    cy.contains('[role="tab"]', 'Fichiers').should('exist')
    childrenTab().should('not.exist')
  })

  it('should not request children when the dataset has none', () => {
    const dataset = buildParent(0)
    visit(dataset)

    cy.contains('[role="tab"]', 'Fichiers').should('exist')
    childrenTab().should('not.exist')
    cy.get(`@get_datasets_children_${dataset.id}.all`).should('have.length', 0)
  })
})

describe('Dataset Page - Slug URL', () => {
  let dataset: DatasetV2

  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
    dataset = datasetFactory.one()
    cy.mockDatasetAndRelatedObjects(dataset)
  })

  it('should replace the id with the slug in the URL', () => {
    cy.visit(`/datasets/${dataset.id}`)
    cy.wait(`@get_datasets_${dataset.id}`)

    cy.location('pathname').should('eq', `/datasets/${dataset.slug}`)
    cy.get('h1').should('contain', dataset.title)
  })

  it('should keep the tab and query when replacing the id', () => {
    cy.visit(`/datasets/${dataset.id}/files?resource_id=abc`)
    cy.wait(`@get_datasets_${dataset.id}`)

    cy.location('pathname').should('eq', `/datasets/${dataset.slug}/files`)
    cy.location('search').should('eq', '?resource_id=abc')
  })

  it('should keep the slug URL as is', () => {
    cy.visit(`/datasets/${dataset.slug}`)
    cy.wait(`@get_datasets_${dataset.slug}`)

    cy.location('pathname').should('eq', `/datasets/${dataset.slug}`)
    cy.get('h1').should('contain', dataset.title)
  })
})
