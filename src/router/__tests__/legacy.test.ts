import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import {
  useGlobalSearchPageRoutes,
  useTopicAdminPagesRoutes
} from '@/router/utils'

vi.mock('@/config', () => {
  const page = (object_type: string, legacy_paths?: string[]) => ({
    object_type,
    legacy_paths,
    title: object_type,
    filters: []
  })
  return {
    default: {
      website: {},
      pages: {
        datasets: page('datasets', ['donnees']),
        services: page('dataservices', ['api', 'apis']),
        collections: page('topics', ['bouquets']),
        // topics page without admin routes
        defis: page('topics', ['challenges']),
        // detail-only page
        themes: page('topics', ['old-themes'])
      }
    }
  }
})

const topicConf = { displayMetadata: true, enableReadMore: true }

// resolves without navigating, so lazy view components are not loaded
const resolve = (path: string) => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      useGlobalSearchPageRoutes({ pageKey: 'datasets' }),
      useGlobalSearchPageRoutes({ pageKey: 'services' }),
      useGlobalSearchPageRoutes({ pageKey: 'collections', topicConf }),
      ...useTopicAdminPagesRoutes({ pageKey: 'collections', topicConf }),
      useGlobalSearchPageRoutes({ pageKey: 'defis', topicConf }),
      useGlobalSearchPageRoutes({
        pageKey: 'themes',
        topicConf,
        renderRootPage: false
      }),
      { path: '/:pathMatch(.*)', name: 'not_found', component: {} }
    ]
  })
  return router.resolve(path)
}

describe('legacy_paths redirects', () => {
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
    ['/admin/bouquets/drafts', '/admin/collections/drafts'],
    // topics page without admin routes
    ['/challenges/my-slug', '/defis/my-slug'],
    // detail-only page
    ['/old-themes/my-slug', '/themes/my-slug']
  ])('redirects %s to %s', (from, to) => {
    const route = resolve(from)
    const redirect = route.matched.at(-1)?.redirect
    expect(typeof redirect).toBe('function')
    expect((redirect as (to: typeof route) => string)(route)).toBe(to)
  })

  it.each(['/admin/challenges/add', '/bouquetsfoo'])(
    'does not redirect %s',
    (path) => {
      expect(resolve(path).name).toBe('not_found')
    }
  )
})
