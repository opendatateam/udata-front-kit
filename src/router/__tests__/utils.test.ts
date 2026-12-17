import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import {
  useGlobalSearchPageRoutes,
  useTopicAdminPagesRoutes
} from '@/router/utils'

vi.mock('@/config', () => ({
  default: {
    website: {},
    pages: {
      collections: {
        object_type: 'topics',
        legacy_paths: ['bouquets'],
        filters: []
      },
      defis: {
        object_type: 'topics',
        legacy_paths: ['challenges'],
        filters: []
      }
    }
  }
}))

const topicConf = { displayMetadata: true, enableReadMore: true }

// resolves without navigating, so lazy view components are not loaded
const redirectOf = (path: string) => {
  const route = createRouter({
    history: createMemoryHistory(),
    routes: [
      useGlobalSearchPageRoutes({ pageKey: 'collections', topicConf }),
      ...useTopicAdminPagesRoutes({ pageKey: 'collections', topicConf }),
      // no admin routes
      useGlobalSearchPageRoutes({ pageKey: 'defis', topicConf })
    ]
  }).resolve(path)
  const redirect = route.matched.at(-1)?.redirect
  return typeof redirect === 'function' ? redirect(route, route) : undefined
}

describe('legacy_paths redirects', () => {
  it('redirects public and admin paths, keeping subpath, query and hash', () => {
    expect(redirectOf('/bouquets/my-slug/discussions?a=1#b')).toBe(
      '/collections/my-slug/discussions?a=1#b'
    )
    expect(redirectOf('/admin/bouquets/add?theme=x')).toBe(
      '/admin/collections/add?theme=x'
    )
  })

  it('does not redirect admin paths when the page has no admin routes', () => {
    expect(redirectOf('/challenges')).toBe('/defis')
    expect(redirectOf('/admin/challenges/add')).toBeUndefined()
  })

  it('does not match paths only sharing the legacy prefix', () => {
    expect(redirectOf('/bouquetsfoo')).toBeUndefined()
  })
})
