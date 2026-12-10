<script setup lang="ts">
import { trackEvent } from '@datagouv/components-next'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import config from '@/config'
import type { MenuConfig } from '@/model/config'

const route = useRoute()

const isActive = (link: string) => {
  // explicit override for routes that don't share a path prefix with their nav
  // menu entry at all (e.g. /organizations/:oid highlighting "Contributeurs" at /contributors)
  if (route.meta.activeMenuLink === link) return true
  // highlight the parent section nav item for routes that share a pageKey but live outside /:pageKey (e.g. /admin/:pageKey/drafts)
  if (route.meta.pageKey && link === `/${route.meta.pageKey}`) return true
  return route.matched.some(({ path }) => {
    if (path === '/') return link === path
    return link.indexOf(path) === 0
  })
}

// extra keys (aria-current, target, rel) fall through to the rendered link
const navItems = computed(() => {
  const menuConfig: MenuConfig[] = config.website.menu ?? []
  return menuConfig.map(({ external, links, ...item }) => {
    const active = isActive(item.to)
    if (links?.length) {
      return {
        title: item.text,
        active,
        // exact match: a sub-link sharing its parent's prefix would match every page
        links: links.map(({ to, text, icon }) => ({
          to,
          text,
          icon,
          'aria-current': route.path === to ? 'page' : undefined,
          onClick: () =>
            trackEvent('Navigation principale', 'Clic onglet', text)
        }))
      }
    }
    if (external) {
      return { ...item, target: '_blank', rel: 'noopener noreferrer' }
    }
    return {
      ...item,
      'aria-current': active ? 'page' : undefined,
      onClick: () =>
        trackEvent('Navigation principale', 'Clic onglet', item.text)
    }
  })
})
</script>

<template>
  <DsfrNavigation id="main-nav" tabindex="-1" :nav-items="navItems" />
</template>
