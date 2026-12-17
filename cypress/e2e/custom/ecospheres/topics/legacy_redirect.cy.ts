import { topicFactory } from '@/fixtures/factories/topics_factory'
import { setupTopicWithExistingFactors } from './support'

describe('Topics - Legacy /bouquets redirects', () => {
  beforeEach(() => {
    cy.mockMatomo()
    cy.mockStaticDatagouv()
    cy.mockSpatialLevels()
  })

  it('should redirect the list page and keep the query', () => {
    cy.mockSpatialZone()
    cy.mockSpatialZonesSuggest()
    cy.mockListApis('topics', topicFactory.many(3))

    cy.visit('/bouquets?q=eau')

    cy.location('pathname').should('eq', '/collections')
    cy.location('search').should('eq', '?q=eau')
  })

  it('should redirect a detail page and keep the tab, query and hash', () => {
    const { testTopic } = setupTopicWithExistingFactors()

    cy.visit(`/bouquets/${testTopic.slug}/discussions?foo=bar#baz`)

    cy.location('pathname').should(
      'eq',
      `/collections/${testTopic.slug}/discussions`
    )
    cy.location('search').should('eq', '?foo=bar')
    cy.location('hash').should('eq', '#baz')
  })

  it('should redirect admin pages', () => {
    cy.simulateConnectedUser({
      id: 'test-user-id',
      first_name: 'Test',
      last_name: 'User'
    })

    cy.visit('/admin/bouquets/add?theme=mieux-se-loger')

    cy.location('pathname').should('eq', '/admin/collections/add')
    cy.location('search').should('eq', '?theme=mieux-se-loger')
  })
})
