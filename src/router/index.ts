import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import config from '@/config'
import type { StaticPageConfig } from '@/model/config'
import { rewriteDiscussionHash } from '@/router/deeplinks'
import type { TopicPageRouterConf } from '@/router/model'
import {
  useGlobalSearchPageRoutes,
  useTopicAdminPagesRoutes
} from '@/router/utils'
import LocalStorageService from '@/services/LocalStorageService'
import { usePagesConf } from '@/utils/config'
import { useResourceExplorer } from '@/utils/explorer'
import NotFoundView from '@/views/NotFoundView.vue'
import StaticPageView from '@/views/StaticPageView.vue'
import { toast } from '@datagouv/components-next'

// common/default routes
const defaultRoutes: RouteRecordRaw[] = [
  // home
  {
    path: '/',
    name: 'home',
    meta: {
      title: 'Accueil'
    },
    component: async () => await import('@/views/HomeView.vue')
  },
  // fullscreen resource explorer, opt-in per site
  {
    path: '/explore/:item_id',
    name: 'explore',
    meta: {
      fullscreen: true,
      preserveScrollOnReplace: true
    },
    component: async () =>
      await import('@/views/datasets/DatasetExploreView.vue'),
    beforeEnter: () => {
      const { eligible } = useResourceExplorer()
      if (!eligible.value) {
        return { name: 'not_found' }
      }
    }
  },
  // design system showcase
  {
    path: '/_design',
    component: async () => await import('@/views/design/DesignLayoutView.vue'),
    children: [
      {
        path: '',
        redirect: { name: 'design_cards' }
      },
      {
        path: 'cards',
        name: 'design_cards',
        meta: {
          title: 'Cartes'
        },
        component: async () =>
          await import('@/views/design/DesignCardsView.vue')
      }
    ]
  },
  // technical pages
  {
    path: '/404',
    name: 'not_found',
    meta: {
      title: 'Page introuvable'
    },
    component: NotFoundView
  }
]

// static pages
const pages: RouteRecordRaw[] = (config.website.router.static_pages ?? []).map(
  (item: StaticPageConfig) => {
    return {
      path: item.route,
      name: item.id,
      component: StaticPageView,
      props: { url: item.url }
    }
  }
)

// oauth
if (config.website.oauth_option === true) {
  defaultRoutes.push(
    {
      path: '/login',
      name: 'login',
      // the oauth flow relies on localStorage to persist PKCE state across the redirect
      beforeEnter: () => {
        if (!LocalStorageService.isAvailable()) {
          toast.error(
            'La connexion nécessite que votre navigateur autorise le stockage local.'
          )
          return { name: 'home' }
        }
      },
      component: async () => await import('@/views/LoginView.vue')
    },
    {
      path: '/login/callback',
      name: 'login_callback',
      component: async () => await import('@/views/LoginView.vue')
    },
    {
      path: '/logout',
      name: 'logout',
      component: async () => await import('@/views/LogoutView.vue')
    }
  )
}

// sitemap
if (config.website.sitemap != null) {
  defaultRoutes.push({
    path: '/sitemap',
    name: 'Sitemap',
    meta: {
      title: 'Plan du site'
    },
    component: async () => await import('@/views/SitemapView.vue'),
    props: () => ({
      sitemap: config.website.sitemap
    })
  })
}

// used for topic pages generated below
const DEFAULT_TOPIC_CONF: TopicPageRouterConf = {
  displayMetadata: true,
  enableReadMore: true
}

// mirrors what a hand-written custom/<site>/routes.ts does for a plain config.pages entry:
// one search route per page, plus topic admin routes when the page is a topics page
function generateRoutesFromConfig(): RouteRecordRaw[] {
  const routes: RouteRecordRaw[] = []
  for (const [pageKey, pageConf] of Object.entries(usePagesConf())) {
    if (pageConf.object_type === 'topics') {
      routes.push(
        useGlobalSearchPageRoutes({ pageKey, topicConf: DEFAULT_TOPIC_CONF })
      )
      routes.push(
        ...useTopicAdminPagesRoutes({ pageKey, topicConf: DEFAULT_TOPIC_CONF })
      )
    } else {
      routes.push(useGlobalSearchPageRoutes({ pageKey }))
    }
  }
  return routes
}

// custom routes from site-specific routes definition, and optional extra design system pages
async function loadRoutes(): Promise<{
  routes: RouteRecordRaw[]
  designRoutes: RouteRecordRaw[]
}> {
  const importedModule = await import(
    `../custom/${import.meta.env.VITE_SITE_ID}/routes.ts`
  ).catch(() => {
    console.debug(
      'No custom routes.ts for this site, generating routes from config.pages'
    )
    return { routes: generateRoutesFromConfig() }
  })
  return {
    routes: importedModule.routes,
    designRoutes: importedModule.designRoutes ?? []
  }
}

const siteRoutesPromise = loadRoutes()
// merge routes and give priority to siteRoutes for same path
const routesMap = new Map()
defaultRoutes.forEach((route) => {
  routesMap.set(route.path, route)
})
const routerPromise = siteRoutesPromise.then((site) => {
  site.routes.forEach((route) => {
    routesMap.set(route.path, route)
  })
  // site design pages, listed in the design system side menu with the default ones
  routesMap.get('/_design')?.children?.push(...site.designRoutes)
  const routes = Array.from(routesMap.values())
  routes.push(...pages)
  // catch all 404 (keep at the end of the list)
  routes.push({
    path: '/:pathMatch(.*)',
    component: NotFoundView
  })
  const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    scrollBehavior(to, from, savedPosition) {
      // Skip auto-scroll for factor hashes - we handle scrolling manually in TopicDetailView
      if (to.hash.startsWith('#factor-')) {
        return false
      }
      if (to.hash !== '') {
        // Only scroll if the element is already in the DOM. If it isn't (async content),
        // the target component has to scroll to the hash itself once rendered.
        if (document.querySelector(to.hash)) {
          return { el: to.hash }
        }
        return false
      }
      // Preserve scroll when switching tabs or query on a detail page, unless back/forward
      if (
        to.meta.objectType &&
        to.name === from.name &&
        to.params.item_id === from.params.item_id
      ) {
        return savedPosition ?? false
      }
      // Preserve scroll when switching between search list pages (e.g. datasets ↔ indicators)
      if (to.meta.searchConfig && from.meta.searchConfig) {
        return false
      }
      // When asked explicitely by route, do not scroll to top when navigating on the same page
      if (to.path === from.path && to.meta.preserveScrollOnReplace) {
        return false
      }
      if (savedPosition !== null) {
        return savedPosition
      } else {
        return { top: 0 }
      }
    }
  })
  router.beforeEach(rewriteDiscussionHash)
  return router
})

export default routerPromise
