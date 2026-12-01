<script setup lang="ts">
import { trackEvent } from '@datagouv/components-next'
import { onClickOutside, onKeyStroke } from '@vueuse/core'
import {
  computed,
  ref,
  useTemplateRef,
  watch,
  type ComponentPublicInstance
} from 'vue'
import { useRoute } from 'vue-router'

import config from '@/config'
import type { MenuConfig } from '@/model/config'

const route = useRoute()

const props = defineProps({
  onClick: {
    type: Function as PropType<(id: string) => void>,
    default: () => {}
  }
})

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

const expandedId = ref<string | undefined>()
const toggleMenu = (id: string) => {
  expandedId.value = expandedId.value === id ? undefined : id
}
const closeMenu = () => (expandedId.value = undefined)
// mirrors DsfrNavigation's own closing behavior, bypassed by our slot override
onClickOutside(useTemplateRef<ComponentPublicInstance>('nav'), closeMenu)
onKeyStroke('Escape', closeMenu)
watch(() => route.path, closeMenu)

const navItems = computed(() => {
  const menuConfig: MenuConfig[] = config.website.menu ?? []
  return menuConfig.map((item) => {
    return {
      ...item,
      active: isActive(item.to),
      'aria-current': isActive(item.to) ? 'page' : undefined,
      // exact match: a sub-link sharing its parent's prefix would match every page
      links: item.links?.map((link) => ({
        ...link,
        'aria-current': route.path === link.to ? 'page' : undefined
      }))
    }
  })
})
</script>

<template>
  <!-- pass a dummy nav-items to satisfy props check, we're overriding the slot anyway -->
  <DsfrNavigation id="main-nav" ref="nav" :nav-items="[]">
    <DsfrNavigationItem v-for="(navItem, idx) of navItems" :key="idx">
      <a
        v-if="navItem.to && navItem.text && navItem.external"
        class="fr-nav__link"
        :href="navItem.to"
        target="_blank"
        rel="noopener noreferrer"
        >{{ navItem.text }}</a
      >
      <DsfrNavigationMenu
        v-else-if="navItem.links?.length"
        :id="`main-nav-menu-${idx}`"
        :title="navItem.text"
        :links="navItem.links"
        :active="navItem.active"
        :expanded-id="expandedId"
        @toggle-id="toggleMenu"
      />
      <DsfrNavigationMenuLink
        v-else-if="navItem.to && navItem.text"
        v-bind="navItem"
        @toggle-id="props.onClick"
        @click="
          trackEvent('Navigation principale', 'Clic onglet', navItem.text)
        "
      />
    </DsfrNavigationItem>
  </DsfrNavigation>
</template>
