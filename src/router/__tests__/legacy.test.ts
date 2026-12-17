import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import type { PageListConf, PagesListConf } from '@/model/config'
import { buildLegacyPathsRedirects } from '../legacy'

const page = (
  object_type: PageListConf['object_type'],
  legacy_paths?: string[]
) => ({ object_type, legacy_paths }) as PageListConf

const pagesConf: PagesListConf = {
  datasets: page('datasets', ['donnees']),
  services: page('dataservices', ['api', 'apis']),
  collections: page('topics', ['bouquets']),
  indicators: page('datasets')
}

const Stub = { template: '<div />' }

// mirrors the routes built by useGlobalSearchPageRoutes and useTopicAdminPagesRoutes
const makeRouter = () =>
  createRouter({
    history: createMemoryHistory(),
    routes: [
      ...Object.keys(pagesConf).flatMap((key) => [
        { path: `/${key}`, component: Stub },
        { path: `/${key}/:item_id/:tab?`, component: Stub }
      ]),
      { path: '/admin/collections/add', component: Stub },
      { path: '/admin/collections/drafts', component: Stub },
      ...buildLegacyPathsRedirects(pagesConf),
      { path: '/:pathMatch(.*)', name: 'not_found', component: Stub }
    ]
  })

const navigate = async (path: string) => {
  const router = makeRouter()
  await router.push(path)
  return router.currentRoute.value
}

describe('buildLegacyPathsRedirects', () => {
  it.each([
    // datasets page
    ['/donnees', '/datasets'],
    [
      '/donnees/abc/resources?resource_id=r1',
      '/datasets/abc/resources?resource_id=r1'
    ],
    // dataservices page, several legacy paths
    ['/api/abc', '/services/abc'],
    ['/apis?q=eau', '/services?q=eau'],
    // topics page, with query and hash
    ['/bouquets', '/collections'],
    ['/bouquets?theme=climat&page=2', '/collections?theme=climat&page=2'],
    ['/bouquets/my-slug#factor-1', '/collections/my-slug#factor-1'],
    [
      '/bouquets/my-slug/discussions?discussion_id=d1#discussion-d1',
      '/collections/my-slug/discussions?discussion_id=d1#discussion-d1'
    ],
    // topics admin pages
    [
      '/admin/bouquets/add?theme=mieux-se-loger',
      '/admin/collections/add?theme=mieux-se-loger'
    ],
    ['/admin/bouquets/drafts', '/admin/collections/drafts']
  ])('redirects %s to %s', async (from, to) => {
    expect((await navigate(from)).fullPath).toBe(to)
  })

  it('does not redirect admin paths for non-topic pages', async () => {
    expect(buildLegacyPathsRedirects(pagesConf).map((r) => r.path)).toEqual([
      '/donnees/:rest(.*)?',
      '/api/:rest(.*)?',
      '/apis/:rest(.*)?',
      '/bouquets/:rest(.*)?',
      '/admin/bouquets/:rest(.*)?'
    ])
  })

  it('does not match paths only sharing the legacy prefix', async () => {
    const route = await navigate('/bouquetsfoo')
    expect(route.name).toBe('not_found')
    expect(route.fullPath).toBe('/bouquetsfoo')
  })

  it('returns no route when no page has legacy paths', () => {
    expect(buildLegacyPathsRedirects({ datasets: page('datasets') })).toEqual(
      []
    )
  })
})
