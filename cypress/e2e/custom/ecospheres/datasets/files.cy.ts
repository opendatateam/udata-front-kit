import { datasetFactory } from '@/fixtures/factories/datasets_factory'
import { resourceFactory } from '@/fixtures/factories/resources_factory'

describe('Dataset Page - Fichiers Tab', () => {
  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
  })

  it('should display resources with the resources explorer, without the opt-in banner', () => {
    const dataset = datasetFactory.one()
    const resource = resourceFactory.one({
      overrides: { title: 'Test resource' }
    })
    cy.mockDatasetAndRelatedObjects(dataset, [resource])

    cy.visit(`/datasets/${dataset.slug}`)
    cy.contains('Test resource').should('be.visible')
    cy.contains('nouvelle navigation dans les ressources').should('not.exist')
  })

  // The on-site link is only built by the explorer, so this also confirms it mounted.
  it('should copy the on-site resource link from the resources explorer', () => {
    const dataset = datasetFactory.one()
    const resource = resourceFactory.one({
      overrides: { title: 'Test resource' }
    })
    cy.mockDatasetAndRelatedObjects(dataset, [resource])

    cy.visit(`/datasets/${dataset.slug}`)

    cy.window().then((win) => {
      cy.stub(win.navigator.clipboard, 'writeText').as('writeText')
    })
    // an icon button: its label is in aria-label, not in its text
    cy.get('button[aria-label="Copier le lien"]:visible').click()

    cy.get('@writeText').should(
      'have.been.calledWith',
      `${Cypress.config('baseUrl')}/datasets/${dataset.slug}/files?resource_id=${resource.id}`
    )
  })
})
