import { topicFactory } from '@/fixtures/factories/topics_factory'

describe('Home Page Ecologie', () => {
  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
    cy.mockSpatialLevels()
    cy.mockDatagouvObjectList('topics', [])
  })

  it('displays user first name and last name on homepage when connected', () => {
    cy.simulateConnectedUser({
      first_name: 'John',
      last_name: 'Doe'
    })

    cy.visit('/')

    cy.contains('John Doe').should('be.visible')
  })

  it('should not display header search on homepage', () => {
    cy.visit('/')
    cy.get('header .fr-search-bar').should('not.exist')
  })

  it('should search datasets on the selected territory', function () {
    if (
      !Cypress.expose('siteConfig').ecospheres?.homepage
        ?.territory_search_enabled
    )
      this.skip()
    cy.mockListApis('datasets')
    // the search page's zone filter loads the selected zone by id
    cy.mockSpatialZone()
    cy.visit('/')

    cy.get('#big-searchbar').type('eau')
    cy.get('#big-select-territory').type('Par')
    cy.wait('@get_spatial_zones_suggest').then(({ request }) => {
      // suggestions are scoped like the datasets page geozone filter
      const geozoneFilter = Cypress.expose(
        'siteConfig'
      ).pages.datasets.filters.find(
        (f: { type: string }) => f.type === 'geozone'
      )
      const params = new URL(request.url).searchParams
      expect(params.getAll('level')).to.deep.eq(geozoneFilter.levels ?? [])
      expect(params.getAll('zone')).to.deep.eq(geozoneFilter.zones ?? [])
    })
    cy.contains('[role="option"]', '75056').click()
    cy.get('#big-select-territory').should('have.value', 'Paris')
    cy.contains('button', 'Rechercher').click()

    cy.location().should((loc) => {
      const params = new URLSearchParams(loc.search)
      expect(loc.pathname).to.eq('/datasets')
      expect(params.get('q')).to.eq('eau')
      expect(params.get('geozone')).to.eq('fr:commune:75056')
    })
  })

  describe('Collections thématiques Cards Display', () => {
    it('should display collection cards in the discover section', () => {
      cy.visit('/')

      cy.contains('h2', 'Collections thématiques').should('be.visible')
      cy.get('.collection-card').should('have.length.greaterThan', 0)
      cy.contains('a', 'Collections thématiques').should('be.visible')
    })

    it('should display the total count of collections', () => {
      cy.mockDatagouvObjectList('topics', topicFactory.many(3))
      cy.visit('/')
      cy.get('.summary-count').should('have.text', '3')
    })

    it('should navigate to collection thématique detail page when clicking on a card', () => {
      cy.visit('/')

      cy.get('.collection-card').contains('a').first().click()
      cy.url().should('include', '/collections/')
    })
  })

  describe('Catalogues partenaires', () => {
    // networks can be disabled per environment (e.g. prod)
    before(function () {
      if (!Cypress.expose('siteConfig').networks) this.skip()
    })

    it('should link to the internal partner network pages', () => {
      cy.visit('/')

      cy.contains('Catalogues partenaires').should('be.visible')
      cy.get('.network-catalog-link[href="/contributors/sieau"]').should(
        'be.visible'
      )
      cy.get('.network-catalog-link[href="/contributors/simm"]').should(
        'be.visible'
      )
    })
  })
})
