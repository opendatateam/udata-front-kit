// The extended information section is only enabled by the ecospheres config (show_extended_information_panel)
import { datasetFactory } from '@/fixtures/factories/datasets_factory'
import type { DatasetV2 } from '@datagouv/components-next'

describe('Dataset Page - Extended information', () => {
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

  it('should link a harvested http URI', () => {
    const uri = 'https://catalogue.example.com/datasets/abc'
    visitInformations(datasetFactory.one({ overrides: { harvest: { uri } } }))

    cy.contains('dt', 'Identifiant de ressource unique')
      .parent()
      .find('a')
      .should('have.attr', 'href', uri)
  })

  it('should not link a harvested URI that is not an URL', () => {
    const uri = 'urn:uuid:7b2a4c1e-0000-4000-8000-000000000000'
    visitInformations(datasetFactory.one({ overrides: { harvest: { uri } } }))

    cy.contains('dt', 'Identifiant de ressource unique')
      .parent()
      .should('contain', uri)
      .find('a')
      .should('not.exist')
  })

  it('should hide the section when nothing is filled', () => {
    visitInformations(
      datasetFactory.one({
        overrides: { harvest: { issued_at: '2019-08-09T00:00:00+00:00' } }
      })
    )

    cy.contains('h3', 'Temporalité').should('be.visible')
    cy.contains('Informations étendues').should('not.exist')
  })
})
