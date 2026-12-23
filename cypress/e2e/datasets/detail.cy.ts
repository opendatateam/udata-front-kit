import { datasetFactory } from '@/fixtures/factories/datasets_factory'
import { resourceFactory } from '@/fixtures/factories/resources_factory'
import type { DatasetV2 } from '@datagouv/components-next'

describe('Dataset Page - Status badge', () => {
  const visit = (dataset: DatasetV2) => {
    cy.mockDatasetAndRelatedObjects(dataset)
    cy.visit(`/datasets/${dataset.id}`)
    cy.wait(`@get_datasets_${dataset.id}`)
    cy.get('h1').should('contain', dataset.title)
  }

  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
  })

  it('should display the "Archivé" badge for an archived dataset', () => {
    visit(datasetFactory.one({ overrides: { archived: true } }))

    cy.contains('.fr-badge', 'Archivé').should('be.visible')
  })

  it('should not display a status badge for a public dataset', () => {
    visit(datasetFactory.one())

    cy.contains('.fr-badge', 'Archivé').should('not.exist')
    cy.contains('.fr-badge', 'Brouillon').should('not.exist')
    cy.contains('.fr-badge', 'Supprimé').should('not.exist')
  })
})

describe('Dataset Page - DOI', () => {
  const DOI = '10.1234/abcd'

  const visitInformations = (dataset: DatasetV2) => {
    cy.mockDatasetAndRelatedObjects(dataset)
    cy.visit(`/datasets/${dataset.id}`)
    cy.wait(`@get_datasets_${dataset.id}`)
    cy.contains('button', 'Informations').click()
  }

  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
  })

  it('should display the dataset DOI', () => {
    const dataset = datasetFactory.one({
      overrides: { doi: DOI }
    })
    visitInformations(dataset)

    cy.contains('a', DOI).should('have.attr', 'href', `https://doi.org/${DOI}`)
    cy.get('button[aria-label="Copier le DOI"]').should('exist')
  })

  it('should display the DOI from the harvest source', () => {
    const dataset = datasetFactory.one({
      overrides: { harvest: { doi: DOI } }
    })
    visitInformations(dataset)

    cy.contains('a', DOI).should('have.attr', 'href', `https://doi.org/${DOI}`)
  })

  it('should prefer the data.gouv.fr DOI over the harvest source one', () => {
    const sourceDoi = '10.1234/source'
    const dataset = datasetFactory.one({
      overrides: { doi: DOI, harvest: { doi: sourceDoi } }
    })
    visitInformations(dataset)

    cy.contains('a', DOI).should('have.attr', 'href', `https://doi.org/${DOI}`)
    cy.contains(sourceDoi).should('not.exist')
  })

  it('should link to data.gouv.fr to request a DOI', () => {
    const dataset = datasetFactory.one()
    visitInformations(dataset)

    cy.contains("Ce jeu de données n'a pas de DOI.").should('be.visible')
    cy.contains('a', 'Demander un DOI sur data.gouv.fr').should(
      'have.attr',
      'href',
      `${dataset.page}/informations`
    )
  })

  it('should not display the DOI block for a private dataset', () => {
    const dataset = datasetFactory.one({ overrides: { private: true } })
    visitInformations(dataset)

    cy.contains('dt', 'Identifiant').should('be.visible')
    cy.contains('dt', 'DOI').should('not.exist')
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
