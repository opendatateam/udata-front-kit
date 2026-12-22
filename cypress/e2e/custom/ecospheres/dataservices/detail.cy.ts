import { dataserviceFactory } from '@/fixtures/factories/dataservices_factory'
import { datasetFactory } from '@/fixtures/factories/datasets_factory'
import { discussionFactory } from '@/fixtures/factories/discussions_factory'
import type {
  Dataservice,
  DatasetV2,
  DatasetV2WithFullObject
} from '@datagouv/components-next'
import { createIndicator } from '../indicators/support'

/**
 * Helper to create a dataservice with all necessary mocks
 */
function createMockedDataservice(
  overrides: Partial<Dataservice> = {},
  datasets: (DatasetV2 | DatasetV2WithFullObject)[] = []
): Dataservice {
  const dataservice = dataserviceFactory.one({ overrides })

  // Mock the dataservice itself
  cy.mockDatagouvObject('dataservices', dataservice.id, dataservice)
  cy.mockDatagouvObject('dataservices', dataservice.slug, dataservice)
  cy.mockDataserviceMetricsApi(dataservice.id)

  // Mock the datasets for this dataservice
  cy.intercept('GET', `**/api/1/datasets/?dataservice=${dataservice.id}**`, {
    statusCode: 200,
    body: {
      data: datasets,
      total: datasets.length,
      page: 1,
      page_size: 20,
      next_page: null,
      previous_page: null
    }
  }).as('getDataserviceDatasets')

  return dataservice
}

describe('Dataservices (API) - Detail Page', () => {
  let testDataservice: Dataservice
  let testDatasets: DatasetV2[]

  beforeEach(() => {
    cy.mockMatomo()
    cy.simulateDisconnectedUser()
    cy.mockStaticDatagouv()
    cy.mockDatagouvObjectList('discussions')

    // Mock contact roles endpoint
    cy.intercept('GET', '**/api/1/contacts/roles/', {
      statusCode: 200,
      body: []
    }).as('getContactRoles')

    // Create test datasets associated with the dataservice
    testDatasets = datasetFactory.many(2)

    // Create a test dataservice with all the fields needed
    testDataservice = createMockedDataservice(
      {
        availability: 99.9,
        created_at: '2024-01-15T12:00:00+00:00',
        metadata_modified_at: '2025-07-28T12:00:00+00:00',
        business_documentation_url: 'https://example.com/docs/business',
        machine_documentation_url: 'https://example.com/docs/swagger.json',
        contact_points: [
          {
            id: 'contact-1',
            name: 'API Support',
            email: 'api-support@example.com',
            role: 'contact'
          }
        ]
      },
      testDatasets
    )
  })

  describe('Basic Information Display', () => {
    beforeEach(() => {
      cy.visit(`/dataservices/${testDataservice.slug}`)
      cy.wait(`@get_dataservices_${testDataservice.slug}`)
    })

    it('should display the dataservice title', () => {
      cy.get('h1').should('contain', testDataservice.title)
    })

    it('should display the dataservice description', () => {
      cy.contains(testDataservice.description).should('be.visible')
    })

    it('should display breadcrumb navigation', () => {
      cy.get('nav[aria-label="vous êtes ici :"]').should('exist')
      cy.get('nav[aria-label="vous êtes ici :"]')
        .contains('Accueil')
        .should('exist')
      cy.get('nav[aria-label="vous êtes ici :"]')
        .contains('API')
        .should('exist')
      cy.get('nav[aria-label="vous êtes ici :"]')
        .contains(testDataservice.title)
        .should('exist')
    })
  })

  describe('Producer Information', () => {
    beforeEach(() => {
      cy.visit(`/dataservices/${testDataservice.slug}`)
      cy.wait(`@get_dataservices_${testDataservice.slug}`)
    })

    it('should display producer section', () => {
      cy.contains('dt', 'Producteur').should('be.visible')
    })

    it('should display organization name', () => {
      cy.contains(
        testDataservice.organization?.name || 'no org in test data'
      ).should('be.visible')
    })
  })

  describe('Metadata Display', () => {
    beforeEach(() => {
      cy.visit(`/dataservices/${testDataservice.slug}`)
      cy.wait(`@get_dataservices_${testDataservice.slug}`)
    })

    it('should display last update date', () => {
      cy.contains('dt', 'Dernière mise à jour')
        .next('dd')
        .should('be.visible')
        .and('contain', '28 juillet 2025')
    })

    it('should display rate limiting information when available', () => {
      cy.contains("Limite d'appels").should('be.visible')
      cy.contains(testDataservice.rate_limiting).should('be.visible')
    })

    it('should display availability percentage', () => {
      cy.contains('Taux de disponibilité').should('be.visible')
      cy.contains('99.9%').should('be.visible')
    })

    it('should display access type badge', () => {
      // exact match: "Ouvert avec un compte" also contains "Ouvert"
      cy.contains('dt', 'Accès')
        .next('dd')
        .contains(/^\s*Ouvert\s*$/)
        .should('be.visible')
    })
  })

  describe('Contact Points', () => {
    beforeEach(() => {
      cy.visit(`/dataservices/${testDataservice.slug}`)
      cy.wait(`@get_dataservices_${testDataservice.slug}`)
    })

    it('should display contact points when available', () => {
      cy.contains('Contact').should('be.visible')
      cy.contains('a', 'API Support').should(
        'have.attr',
        'href',
        'mailto:api-support@example.com'
      )
    })
  })

  describe('Documentation Links', () => {
    beforeEach(() => {
      cy.visit(`/dataservices/${testDataservice.slug}`)
      cy.wait(`@get_dataservices_${testDataservice.slug}`)
      cy.intercept('GET', 'https://example.com/docs/swagger.json', {
        statusCode: 200,
        body: {}
      }).as('getSwagger')
    })

    it('should display business documentation button when available', () => {
      cy.contains('Documentation métier').should('be.visible')
    })

    it('should display swagger documentation section when available', () => {
      cy.contains('Swagger').should('be.visible')
    })

    it('should toggle swagger documentation when clicked', () => {
      // Initially, swagger should be collapsed
      cy.get('.swagger-toggle').should('be.visible')

      // Click to expand
      cy.get('.swagger-toggle').click()

      // swagger spec is called
      cy.wait('@getSwagger')
    })
  })

  describe('Tabs Navigation', () => {
    beforeEach(() => {
      cy.visit(`/dataservices/${testDataservice.slug}`)
      cy.wait(`@get_dataservices_${testDataservice.slug}`)
    })

    it('should display all three tabs', () => {
      cy.contains('button', 'Données').should('be.visible')
      cy.contains('button', 'Discussions').should('be.visible')
      cy.contains('button', 'Informations').should('be.visible')
    })

    it('should show datasets tab by default', () => {
      cy.wait('@getDataserviceDatasets')

      // The datasets tab content should be visible
      cy.get('#tab-content-datasets').should('be.visible')
      cy.contains(`${testDatasets.length} jeux de données`).should('be.visible')
    })

    it('should display associated datasets', () => {
      cy.wait('@getDataserviceDatasets')

      testDatasets.forEach((dataset) => {
        cy.contains(dataset.title).should('be.visible')
      })
    })

    it('should switch to discussions tab when clicked', () => {
      cy.contains('button', 'Discussions').click()

      // Discussions tab content should be visible
      cy.get('#tab-content-discussions').should('be.visible')
      cy.contains("Il n'y a pas encore de discussion pour cette API").should(
        'be.visible'
      )
    })

    it('should switch to informations tab when clicked', () => {
      cy.contains('button', 'Informations').click()

      // Informations tab content should be visible
      cy.get('#tab-content-informations').should('be.visible')
      cy.contains('Informations techniques').should('be.visible')
      cy.contains('dt', 'Identifiant').should('be.visible')
      cy.contains(testDataservice.id).should('be.visible')
      cy.get('#tab-content-informations').within(() => {
        cy.contains('dt', 'Dernière mise à jour')
          .next('dd')
          .should('contain', '28 juillet 2025')
        cy.contains('dt', 'Date de création')
          .next('dd')
          .should('contain', '15 janvier 2024')
      })
    })

    it('should copy the identifier', () => {
      cy.contains('button', 'Informations').click()
      cy.window().then((win) => {
        cy.stub(win.navigator.clipboard, 'writeText').as('writeText').resolves()
      })

      cy.contains('button', "Copier l'identifiant").click()

      cy.get('@writeText').should('have.been.calledWith', testDataservice.id)
    })
  })

  describe('Slug URL', () => {
    it('should replace the id with the slug without reloading', () => {
      cy.visit(`/dataservices/${testDataservice.id}`)
      cy.wait(`@get_dataservices_${testDataservice.id}`)
      cy.wait('@getDataserviceDatasets')

      cy.location('pathname').should(
        'eq',
        `/dataservices/${testDataservice.slug}`
      )
      cy.get('h1').should('contain', testDataservice.title)
      cy.get('@getDataserviceDatasets.all').should('have.length', 1)
    })
  })

  describe('Addressable tabs', () => {
    const basePath = () => `/dataservices/${testDataservice.slug}`

    it('should reflect the selected tab in the URL', () => {
      cy.visit(basePath())
      cy.wait(`@get_dataservices_${testDataservice.slug}`)

      cy.contains('button', 'Discussions').click()
      cy.location('pathname').should('eq', `${basePath()}/discussions`)

      cy.contains('button', 'Données').click()
      cy.location('pathname').should('eq', basePath())
    })

    it('should open the tab from the URL', () => {
      cy.visit(`${basePath()}/informations`)
      cy.wait(`@get_dataservices_${testDataservice.slug}`)

      cy.get('#tab-content-informations').should('be.visible')
      cy.get('[role="tab"][aria-selected="true"]').should(
        'contain',
        'Informations'
      )
    })

    it('should fall back to the default tab for an unknown slug', () => {
      cy.visit(`${basePath()}/unknown`)
      cy.wait(`@get_dataservices_${testDataservice.slug}`)

      cy.get('#tab-content-datasets').should('be.visible')
      cy.get('[role="tab"][aria-selected="true"]').should('contain', 'Données')
    })

    it('should not scroll to top when switching tabs', () => {
      // short viewport so the tabs are below the fold
      cy.viewport(1280, 400)
      cy.visit(basePath())
      cy.wait(`@get_dataservices_${testDataservice.slug}`)

      cy.get('[role="tablist"]').scrollIntoView()
      cy.window().its('scrollY').should('be.gt', 0)
      cy.contains('button', 'Discussions').click()
      cy.location('pathname').should('eq', `${basePath()}/discussions`)
      cy.window().its('scrollY').should('be.gt', 0)
    })
  })

  describe('Tab counts', () => {
    it('should show the linked datasets count on the Données tab and the discussions count on the Discussions tab', () => {
      const countsDataservice = createMockedDataservice(
        {
          metrics: {
            discussions: 6,
            discussions_open: 0,
            followers: 0,
            reuses: 0,
            views: 0
          }
        },
        datasetFactory.many(3)
      )

      // Differs from metrics.discussions: the tab shows the loaded list's total
      cy.mockDatagouvObjectList('discussions', discussionFactory.many(2))

      cy.visit(`/dataservices/${countsDataservice.slug}`)
      cy.wait(`@get_dataservices_${countsDataservice.slug}`)
      cy.wait('@getDataserviceDatasets')

      cy.contains('button', 'Données (3)').should('be.visible')
      cy.contains('button', 'Discussions (2)').should('be.visible')
      cy.contains('button', 'Informations')
        .find('sup.tab-count')
        .should('not.exist')
    })

    it('should show the linked datasets count when visited by slug', () => {
      const slugDataservice = createMockedDataservice(
        {},
        datasetFactory.many(3)
      )

      cy.visit(`/dataservices/${slugDataservice.slug}`)
      cy.wait(`@get_dataservices_${slugDataservice.slug}`)
      cy.wait('@getDataserviceDatasets')

      cy.contains('button', 'Données (3)').should('be.visible')
      cy.contains('3 jeux de données').should('be.visible')
    })
  })

  describe('Access Type And Availability Variations', () => {
    it('should display "Ouvert avec un compte" badge for open_with_account access', () => {
      const restrictedDataservice = createMockedDataservice({
        access_type: 'open_with_account'
      })

      cy.visit(`/dataservices/${restrictedDataservice.slug}`)
      cy.wait(`@get_dataservices_${restrictedDataservice.slug}`)

      cy.contains('Ouvert avec un compte').should('be.visible')
    })

    it('should display "Accès restreint" badge for restricted access', () => {
      const restrictedDataservice = createMockedDataservice({
        access_type: 'restricted',
        authorization_request_url: 'https://example.com/request-access'
      })

      cy.visit(`/dataservices/${restrictedDataservice.slug}`)
      cy.wait(`@get_dataservices_${restrictedDataservice.slug}`)

      cy.contains('Accès restreint').should('be.visible')
      cy.contains('a', "Faire une demande d'habilitation")
        .should('be.visible')
        .and('have.attr', 'target', '_blank')
        .and('have.attr', 'href', 'https://example.com/request-access')
    })

    it('should follow an authorization request URL that is not in http', () => {
      const ftpDataservice = createMockedDataservice({
        access_type: 'restricted',
        authorization_request_url: 'ftp://example.com/request-access.pdf'
      })

      cy.visit(`/dataservices/${ftpDataservice.slug}`)
      cy.wait(`@get_dataservices_${ftpDataservice.slug}`)

      cy.contains('a', "Faire une demande d'habilitation").should(
        'have.attr',
        'href',
        'ftp://example.com/request-access.pdf'
      )
    })

    it('should hide the availability of a dataservice without one', () => {
      const noAvailabilityDataservice = createMockedDataservice({
        availability: null
      })

      cy.visit(`/dataservices/${noAvailabilityDataservice.slug}`)
      cy.wait(`@get_dataservices_${noAvailabilityDataservice.slug}`)

      cy.get('h1').should('contain', noAvailabilityDataservice.title)
      cy.contains('Taux de disponibilité').should('not.exist')
    })
  })

  describe('Status badge', () => {
    it('should display the "Archivé" badge for an archived dataservice', () => {
      const archivedDataservice = createMockedDataservice({
        archived_at: '2026-10-03T00:00:00+00:00'
      })

      cy.visit(`/dataservices/${archivedDataservice.slug}`)
      cy.wait(`@get_dataservices_${archivedDataservice.slug}`)

      cy.contains('.fr-badge', 'Archivé').should('be.visible')
    })

    it('should not display a status badge for a public dataservice', () => {
      cy.visit(`/dataservices/${testDataservice.slug}`)
      cy.wait(`@get_dataservices_${testDataservice.slug}`)

      cy.get('h1').should('contain', testDataservice.title)
      cy.contains('.fr-badge', 'Archivé').should('not.exist')
      cy.contains('.fr-badge', 'Brouillon').should('not.exist')
      cy.contains('.fr-badge', 'Supprimé').should('not.exist')
    })
  })

  describe('Empty States', () => {
    it('should handle dataservice without datasets', () => {
      // Create a dataservice with no datasets
      const emptyDataservice = createMockedDataservice()

      cy.visit(`/dataservices/${emptyDataservice.slug}`)
      cy.wait(`@get_dataservices_${emptyDataservice.slug}`)

      cy.contains('0 jeu de données').should('be.visible')
    })
  })

  describe('Indicator datasets', () => {
    it('should display indicator datasets with the Indicateur badge', () => {
      // Create a mix of regular datasets and indicator datasets
      const regularDataset = datasetFactory.one({
        overrides: { title: 'Regular Dataset Title' }
      })
      const indicatorDataset = createIndicator({
        title: 'Indicator Dataset Title'
      })

      const ds = createMockedDataservice({}, [regularDataset, indicatorDataset])

      cy.visit(`/dataservices/${ds.slug}`)
      cy.wait(`@get_dataservices_${ds.slug}`)
      cy.wait('@getDataserviceDatasets')

      // Check that both datasets are displayed
      cy.contains('Regular Dataset Title').should('be.visible')
      cy.contains('Indicator Dataset Title').should('be.visible')

      // Check that the indicator dataset has the "Indicateur" badge
      cy.contains('Indicator Dataset Title')
        .closest('.fr-col-12')
        .find('.fr-badge')
        .contains('Indicateur')
        .should('be.visible')

      // Check that the regular dataset does NOT have the "Indicateur" badge
      cy.contains('Regular Dataset Title')
        .closest('.fr-col-12')
        .find('.fr-badge')
        .should('not.exist')
    })
  })
})
