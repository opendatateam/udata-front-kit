import { topicFactory } from '@/fixtures/factories/topics_factory'
import type { Topic } from '@/model/topic'

describe('Topics - List Page', () => {
  let testTopics: Topic[]
  const universeTag =
    Cypress.expose('siteConfig').pages.collections.universe_query.tag
  const universeTagRegex = new RegExp(`[?&]tag=${universeTag}(?:&|$)`)

  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
    cy.mockSpatialLevels()
    cy.mockSpatialZone()
    cy.mockSpatialZonesSuggest()
    testTopics = topicFactory.many(3)
    cy.mockListApis('topics', testTopics)
  })

  describe('List Display', () => {
    it('should display the list of topics', () => {
      cy.visit('/collections')
      cy.wait('@get_topics_list').then((interception) => {
        // Verify the API call includes the universe query tag
        expect(interception.request.url).to.match(universeTagRegex)
      })

      // Check that all topics are displayed
      testTopics.forEach((topic) => {
        cy.contains(topic.name).should('be.visible')
      })
    })

    it('should filter by organization when ADEME is selected', () => {
      cy.visit('/collections')

      // Wait for the initial API calls to complete
      cy.wait('@get_topics_list')
      cy.wait('@get_universe_organizations')

      cy.selectFilterValue('Organisation', 'ADEME')

      // Verify the URL contains the organization parameter
      cy.url().should('include', 'org=534fff4ca3a7292c64a77c95')

      // Wait for the filtered API call and verify parameters
      cy.wait('@get_topics_list').then((interception) => {
        expect(interception.request.url).to.match(
          /[?&]organization=534fff4ca3a7292c64a77c95(?:&|$)/
        )
        expect(interception.request.url).to.match(universeTagRegex)
      })
    })

    it('should filter by theme when a theme is selected', () => {
      cy.visit('/collections')

      // Wait for the initial API calls to complete
      cy.wait('@get_topics_list')

      cy.selectFilterValue('Thématique', 'Mieux consommer')

      // Verify the URL contains the theme parameter
      cy.url().should('include', 'theme=ecospheres-theme-mieux-consommer')

      // Wait for the filtered API call and verify parameters
      cy.wait('@get_topics_list').then((interception) => {
        expect(interception.request.url).to.match(
          /[?&]tag=ecospheres-theme-mieux-consommer(?:&|$)/
        )
        expect(interception.request.url).to.match(universeTagRegex)
      })
    })
  })

  // TODO: private filter not yet ported to UnifiedSearchView.vue
  describe.skip('Draft Checkbox', () => {
    it('should not show "Afficher les brouillons" checkbox when disconnected', () => {
      cy.visit('/collections')
      cy.wait('@get_topics_list')

      // Verify the checkbox does not exist
      cy.contains('Afficher les brouillons').should('not.exist')
    })

    it('should show "Afficher les brouillons" checkbox when connected', () => {
      // Simulate connected user
      cy.simulateConnectedUser({
        id: 'test-user-id',
        first_name: 'Test',
        last_name: 'User'
      })

      cy.visit('/collections')
      cy.wait('@get_topics_list')

      // Verify the checkbox exists and is visible
      cy.contains('Afficher les brouillons').should('be.visible')
    })

    it('should update URL when clicking "Afficher les brouillons"', () => {
      cy.simulateConnectedUser({
        id: 'test-user-id',
        first_name: 'Test',
        last_name: 'User'
      })

      cy.visit('/collections')
      cy.wait('@get_topics_list')

      // Initially, private should not be in URL (default value)
      cy.url().should('not.include', 'private')

      // Verify the checkbox is checked by default
      cy.contains('Afficher les brouillons')
        .parent()
        .find('input[type="checkbox"]')
        .should('be.checked')

      cy.contains('Afficher les brouillons').click()
      cy.url().should('include', 'private=false')

      cy.contains('Afficher les brouillons').click()
      cy.url().should('include', 'private=true')
    })

    it('should send correct private params to API', () => {
      cy.simulateConnectedUser({
        id: 'test-user-id',
        first_name: 'Test',
        last_name: 'User'
      })

      cy.visit('/collections')
      cy.wait('@get_topics_list').then((interception) => {
        // default ON: no private param sent
        expect(interception.request.url).to.not.match(/[?&]private=/)
        expect(interception.request.url).to.match(universeTagRegex)
      })

      cy.contains('Afficher les brouillons').click()
      cy.wait('@get_topics_list').then((interception) => {
        // unchecked OFF: private=false
        expect(interception.request.url).to.match(/[?&]private=false(?:&|$)/)
        expect(interception.request.url).to.match(universeTagRegex)
      })

      cy.contains('Afficher les brouillons').click()
      cy.wait('@get_topics_list').then((interception) => {
        // re-checked ON: no private param
        expect(interception.request.url).to.not.match(/[?&]private=false/)
        expect(interception.request.url).to.match(universeTagRegex)
      })
    })

    // TODO: remove when all servers migrated to private param
    it('should send compat include_private params (old servers)', () => {
      cy.simulateConnectedUser({
        id: 'test-user-id',
        first_name: 'Test',
        last_name: 'User'
      })

      cy.visit('/collections')
      cy.wait('@get_topics_list').then((interception) => {
        // default ON: include_private=true (compat shim)
        expect(interception.request.url).to.match(
          /[?&]include_private=true(?:&|$)/
        )
        expect(interception.request.url).to.match(universeTagRegex)
      })

      cy.contains('Afficher les brouillons').click()
      cy.wait('@get_topics_list').then((interception) => {
        // unchecked OFF: include_private absent (old server hides drafts by its absence)
        expect(interception.request.url).to.not.match(/[?&]include_private=/)
        expect(interception.request.url).to.match(universeTagRegex)
      })

      cy.contains('Afficher les brouillons').click()
      cy.wait('@get_topics_list').then((interception) => {
        // re-checked ON: include_private=true again
        expect(interception.request.url).to.match(
          /[?&]include_private=true(?:&|$)/
        )
        expect(interception.request.url).to.match(universeTagRegex)
      })
    })
  })
})
