describe('Culture - Home Page', () => {
  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
    cy.mockGristRecords('*')
    cy.mockListApis('datasets', [])
    cy.visit('/')
  })

  describe('Hero search bar (SearchComponent)', () => {
    const searchBar = () => cy.get('.hero-search-wrapper .fr-search-bar')

    it('should list all datasets when searching with an empty query', () => {
      searchBar().find('button').click()

      cy.location('pathname').should('eq', '/datasets')
      cy.location('search').should('eq', '')
    })

    it('should navigate once when submitting a query with Enter', () => {
      cy.window().then((win) => {
        cy.spy(win.history, 'pushState').as('pushState')
      })

      searchBar().find('input').type('musique{enter}')

      cy.location('pathname').should('eq', '/datasets')
      cy.location('search').should('eq', '?q=musique')
      cy.wait('@get_datasets_list')
      cy.get('@pushState').should('have.been.calledOnce')
    })
  })
})
