<script setup lang="ts">
import { provideDesignMenu } from '@/components/design/designSections'
import { useCanonicalUrl, useMeta } from '@/utils/seo'

const menuItems = provideDesignMenu()

const route = useRoute()

// pages add their groups as they render: start over on each page, before the new one renders
watch(
  () => route.name,
  () => {
    menuItems.value = []
  }
)

// design pages, default and site ones, from this layout's route
const pages = computed(() =>
  (route.matched[0]?.children ?? []).filter(
    (child) => child.name && child.meta?.title
  )
)

// with several pages, they become the first level, the current one holding its groups and sections
const sideMenuItems = computed(() =>
  pages.value.length > 1
    ? pages.value.map((page) => {
        const item = {
          id: `design-page-${String(page.name)}`,
          text: String(page.meta?.title)
        }
        return page.name === route.name
          ? reactive({
              ...item,
              active: true,
              expanded: true,
              menuItems: menuItems.value
            })
          : { ...item, to: { name: page.name } }
      })
    : menuItems.value
)

useMeta({
  description: () => undefined,
  canonicalUrl: useCanonicalUrl(),
  noIndex: () => true
})
</script>

<template>
  <div class="fr-container fr-mt-4w">
    <div class="fr-grid-row fr-grid-row--gutters">
      <div class="fr-col-12 fr-col-md-3">
        <DsfrSideMenu
          class="fr-sidemenu--sticky-full-height"
          heading-title="Système de design"
          title-tag="p"
          button-label="Dans cette rubrique"
        >
          <DsfrSideMenuList id="design-menu-list" :menu-items="sideMenuItems" />
          <ul class="fr-sidemenu__list">
            <DsfrSideMenuListItem>
              <a
                class="fr-sidemenu__link"
                href="https://demo.data.gouv.fr/design"
                target="_blank"
                rel="noopener"
                title="Système de design de data.gouv.fr - nouvelle fenêtre"
              >
                Système de design de data.gouv.fr
              </a>
            </DsfrSideMenuListItem>
          </ul>
        </DsfrSideMenu>
      </div>
      <div class="fr-col-12 fr-col-md-9">
        <RouterView />
      </div>
    </div>
  </div>
</template>
