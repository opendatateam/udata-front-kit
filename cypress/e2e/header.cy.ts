describe('Header search', () => {
  beforeEach(function () {
    if (
      Cypress.expose('siteConfig')?.website?.header?.search?.display !== true
    ) {
      cy.log('header search is not displayed for this site, skipping')
      this.skip()
    }
    cy.mockMatomo()
    cy.mockStaticDatagouv()
    cy.mockListApis('datasets', [])
  })

  it('should list all datasets when searching with an empty query', () => {
    cy.visit('/datasets?q=musique')

    cy.get('input#header-select-search')
      .should('have.value', '')
      .closest('.fr-search-bar')
      .find('button')
      .click()

    cy.location('pathname').should('eq', '/datasets')
    cy.location('search').should('eq', '')
  })

  it('should only show the search bar in the mobile search modal', () => {
    cy.viewport('iphone-se2')
    cy.visit('/datasets')

    cy.get('header .fr-btn--search').click()
    cy.get('#header-navigation .fr-search-bar').should('be.visible')
    cy.get('#header-navigation #main-nav').should('not.be.visible')

    // the menu modal still shows the navigation
    cy.get('[data-testid="close-modal-btn"]').click()
    cy.get('[data-testid="open-menu-btn"]').click()
    cy.get('#header-navigation #main-nav').should('be.visible')
    cy.get('#header-navigation .fr-search-bar').should('not.exist')
  })
})
