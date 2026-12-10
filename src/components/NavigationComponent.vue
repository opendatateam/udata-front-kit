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

<style scoped>
/* dropdown menu links with an icon: a small blue icon before the text, the text left-aligned next to it, long labels wrapping under the text rather than under the icon */
:deep(.fr-menu .fr-nav__link[class*='fr-icon-']) {
  column-gap: 0.75rem;
  align-items: flex-start;
  justify-content: flex-start;
}

:deep(.fr-menu .fr-nav__link[class*='fr-icon-']::before),
:deep(
  .fr-menu
    .fr-nav__link[class*='fr-icon-'][aria-current]:not(
      [aria-current='false']
    )::before
) {
  --icon-size: 1rem;
  margin-top: 0.25rem;
  background-color: var(--text-action-high-blue-france);
}

/* on the current page, DSFR's marker bar would replace the icon: we keep the icon and draw the bar another way */
:deep(
  .fr-menu
    .fr-nav__link[class*='fr-icon-'][aria-current]:not(
      [aria-current='false']
    )::before
) {
  position: static;
  width: var(--icon-size);
  height: var(--icon-size);
}

:deep(
  .fr-menu
    .fr-nav__link[class*='fr-icon-'][aria-current]:not([aria-current='false'])
) {
  box-shadow:
    inset 2px 0 0 0 var(--border-active-blue-france),
    0 calc(-1rem - 1px) 0 -1rem var(--border-default-grey);
}
</style>
