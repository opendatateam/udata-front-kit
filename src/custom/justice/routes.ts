import { useGlobalSearchPageRoutes } from '@/router/utils'
import type { RouteRecordRaw } from 'vue-router'

import { findThematique } from './model/config'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    meta: {
      title: 'Explorer les données de la justice'
    },
    component: async () => await import('./views/HomeView.vue')
  },
  {
    path: '/thematiques',
    name: 'thematiques',
    meta: {
      title: 'Thématiques'
    },
    component: async () => await import('./views/ThematiquesView.vue')
  },
  {
    path: '/thematiques/:slug',
    name: 'thematique',
    component: async () => await import('./views/ThematiqueView.vue'),
    beforeEnter: (to) => {
      if (!findThematique(to.params.slug as string)) {
        return { name: 'not_found' }
      }
    }
  },
  useGlobalSearchPageRoutes({
    pageKey: 'datasets'
  })
]

// extra design system pages, under /_design
export const designRoutes: RouteRecordRaw[] = [
  {
    path: 'visualisations',
    name: 'design_visualisations',
    meta: {
      title: 'Visualisations'
    },
    component: async () => await import('./views/DesignVisualisationsView.vue')
  }
]
