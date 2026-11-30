const hasHeaderSearch = () =>
  Cypress.expose('siteConfig')?.website?.header?.search?.display === true

// focus is returned to the header button by DsfrHeader, we only check the skip links lost it
const shouldHideSkipLinks = () => {
  cy.get('.fr-skiplinks .fr-link:focus').should('not.exist')
  cy.get('.fr-skiplinks').should('have.css', 'opacity', '0')
}

describe('Skip links', () => {
  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
    cy.mockListApis('datasets', [])
    cy.visit('/datasets')
  })

  it('should point to existing targets', () => {
    const expected = ['#main-content', '#main-nav', '#footer']
    if (hasHeaderSearch()) expected.splice(2, 0, '#header-select-search')

    cy.get('.fr-skiplinks .fr-link').should('have.length', expected.length)
    expected.forEach((target, idx) => {
      cy.get('.fr-skiplinks .fr-link')
        .eq(idx)
        .should('have.attr', 'href', target)
      cy.get(target).should('exist')
    })
  })

  it('should make non-interactive targets focusable', () => {
    ;['#main-content', '#main-nav', '#footer'].forEach((target) => {
      cy.get(target).should('have.attr', 'tabindex', '-1')
    })
  })

  it('should stay hidden on page load and show on keyboard focus', () => {
    cy.get('.fr-skiplinks nav').should('have.focus')
    cy.get('.fr-skiplinks').should('have.css', 'opacity', '0')

    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.get('.fr-skiplinks .fr-link').first().should('have.focus')
    cy.get('.fr-skiplinks').should('have.css', 'opacity', '1')
  })

  describe('on mobile', () => {
    beforeEach(() => {
      cy.viewport('iphone-se2')
    })

    it('should open the menu modal from the menu link', () => {
      cy.contains('.fr-skiplinks .fr-link', 'Aller au menu principal').click({
        force: true
      })
      cy.get('#header-navigation #main-nav').should('be.visible')

      cy.get('[data-testid="close-modal-btn"]').click()
      shouldHideSkipLinks()
    })

    it('should open the search modal from the search link', function () {
      if (!hasHeaderSearch()) this.skip()

      cy.contains('.fr-skiplinks .fr-link', 'Aller à la recherche').click({
        force: true
      })
      cy.get('#header-navigation .fr-search-bar').should('be.visible')

      cy.get('[data-testid="close-modal-btn"]').click()
      shouldHideSkipLinks()
    })
  })
})
