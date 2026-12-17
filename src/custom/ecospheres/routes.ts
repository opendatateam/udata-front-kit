import {
  useContributorsRoutes,
  useGlobalSearchPageRoutes,
  useLegacyPathsRedirects,
  useTopicAdminPagesRoutes
} from '@/router/utils'
import type { RouteRecordRaw } from 'vue-router'

const topicConf = {
  displayMetadata: true,
  enableReadMore: true
}

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    meta: {
      title: 'Les données publiques françaises sur la transition écologique'
    },
    component: async () => await import('./views/HomeView.vue')
  },
  useGlobalSearchPageRoutes({
    pageKey: 'datasets',
    cardComponent: async () =>
      await import(
        '@/custom/ecospheres/components/datasets/DatasetOrIndicatorCard.vue'
      )
  }),
  useGlobalSearchPageRoutes({
    pageKey: 'indicators',
    cardComponent: async () =>
      await import(
        '@/custom/ecospheres/components/indicators/IndicatorCard.vue'
      ),
    detailsViewComponent: async () =>
      await import(
        '@/custom/ecospheres/views/indicators/IndicatorDetailView.vue'
      )
  }),
  useGlobalSearchPageRoutes({
    pageKey: 'dataservices',
    datasetCardComponent: async () =>
      await import(
        '@/custom/ecospheres/components/datasets/DatasetOrIndicatorCard.vue'
      )
  }),
  useGlobalSearchPageRoutes({
    pageKey: 'collections',
    topicConf,
    datasetCardComponent: async () =>
      await import(
        '@/custom/ecospheres/components/datasets/DatasetOrIndicatorInTopicCard.vue'
      )
  }),
  ...useTopicAdminPagesRoutes({
    pageKey: 'collections',
    topicConf
  }),
  ...useLegacyPathsRedirects('collections'),
  ...useContributorsRoutes()
]
