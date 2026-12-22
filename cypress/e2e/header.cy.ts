// Read from the browser's accessibility tree: the JS implementations (axe, Testing Library) fall
// back on the placeholder when the label is hidden, Chromium does not.
const getAccessibleName = async (selector: string): Promise<string> => {
  const cdp = (command: string, params: object) =>
    Cypress.automation('remote:debugger:protocol', { command, params })

  const { result } = await cdp('Runtime.evaluate', {
    expression: `document.querySelector('iframe.aut-iframe').contentDocument.querySelector('${selector}')`
  })
  const { nodes } = await cdp('Accessibility.getPartialAXTree', {
    objectId: result.objectId,
    fetchRelatives: false
  })
  return nodes[0].name.value
}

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

    cy.get('input#header-searchbar')
      .should('have.value', '')
      .closest('.fr-search-bar')
      .find('button')
      .click()

    cy.location('pathname').should('eq', '/datasets')
    cy.location('search').should('eq', '')
  })

  it('should name the search input from its label for screen readers', () => {
    cy.visit('/datasets')

    cy.get('input#header-searchbar').should('be.visible')
    cy.get('label[for="header-searchbar"]')
      .invoke('text')
      .then((label) => {
        cy.wrap(null)
          .then(() => getAccessibleName('input#header-searchbar'))
          .should('eq', label.trim())
      })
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
