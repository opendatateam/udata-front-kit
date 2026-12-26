import {
  createTestTopic,
  mockTopicAndRelatedObjects,
  mockTopicElementsByClass
} from './support'

describe('Ecospheres - Topic (Collection) Creation', () => {
  const universeTag =
    Cypress.expose('siteConfig').pages.collections.universe_query.tag

  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
    cy.mockSpatialLevels()

    // Simulate connected user with permissions to create topics
    cy.simulateConnectedUser({
      id: 'test-user-id',
      first_name: 'Test',
      last_name: 'User'
    })
  })

  it('should create a collection with correctly formatted tags from filter selection', () => {
    // Visit the collection creation page
    cy.visit('/admin/collections/add')

    const createdTopic = createTestTopic({ slug: 'test-bouquet-slug' })

    // Mock the POST request for creating the topic/collection
    cy.intercept('POST', '**/topics/', (req) => {
      req.reply({
        statusCode: 201,
        body: { ...createdTopic, ...req.body }
      })
    }).as('createTopic')

    // Mock detail-page APIs triggered after redirect
    mockTopicAndRelatedObjects(createdTopic)
    mockTopicElementsByClass(createdTopic.id, [], [], [])

    // Fill in the required form fields
    cy.get('#input-name').type('Test Collection for Filter Tags')
    cy.get('#input-description').type(
      'This collection tests that filter selections generate correct tag payloads'
    )

    // Select a theme from the filter dropdown
    // Selecting "Mieux consommer" should generate tag: "ecospheres-theme-mieux-consommer"
    cy.get('#input-theme').select('mieux-consommer')

    // Submit the form
    cy.contains('button', 'Enregistrer').click()

    // Verify the API call was made with correct structure and tags
    cy.wait('@createTopic').then((interception) => {
      const requestBody = interception.request.body

      expect(requestBody).to.have.property(
        'name',
        'Test Collection for Filter Tags'
      )
      expect(requestBody).to.have.property('description')
      expect(requestBody).to.have.property('tags')

      expect(requestBody.tags).to.be.an('array')
      expect(requestBody.tags).to.include('ecospheres-theme-mieux-consommer')

      // The tags should also include the universe query tag
      expect(requestBody.tags).to.include(universeTag)
    })

    // Verify redirect to the detail page (optional but good practice)
    cy.url().should('match', /\/collections\/test-bouquet-slug/)
  })

  it('should populate tags from query string filters on initial load', () => {
    // Visit the collection creation page with theme filter in query string
    cy.visit('/admin/collections/add?theme=mieux-se-loger')

    // The form should pre-populate with the theme from query string
    cy.get('#input-theme').should('have.value', 'mieux-se-loger')
  })
})
