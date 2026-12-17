import type { PagesListConf } from '@/model/config'
import type { RouteRecordRaw } from 'vue-router'

const redirectRoute = (from: string, to: string): RouteRecordRaw => ({
  path: `${from}/:rest(.*)?`,
  redirect: (location) => `${to}${location.fullPath.slice(from.length)}`
})

/**
 * Redirects each page's `legacy_paths` to its current path, keeping the rest of the URL
 * (subpath, query, hash). Topic pages also get their admin routes redirected.
 */
export const buildLegacyPathsRedirects = (
  pagesConf: PagesListConf
): RouteRecordRaw[] =>
  Object.entries(pagesConf).flatMap(([pageKey, pageConf]) =>
    (pageConf.legacy_paths ?? []).flatMap((legacy) => [
      redirectRoute(`/${legacy}`, `/${pageKey}`),
      ...(pageConf.object_type === 'topics'
        ? [redirectRoute(`/admin/${legacy}`, `/admin/${pageKey}`)]
        : [])
    ])
  )
