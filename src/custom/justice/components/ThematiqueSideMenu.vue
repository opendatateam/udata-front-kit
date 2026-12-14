<script lang="ts" setup>
import type { ThematiqueSectionConf } from '@/custom/justice/model/config'

// "Sur cette page": one entry per section, an anchor itself or listing its sub-sections as anchors
const props = defineProps<{
  sections: ThematiqueSectionConf[]
}>()

const route = useRoute()

const isCurrent = (slug: string) => route.hash === `#section-${slug}`

// reactive: DsfrSideMenuList toggles `expanded` on the item itself; the section holding the url hash is open, the first one otherwise
const menuItems = props.sections.map((section, index) => {
  const subSections = section.sections ?? []
  // a section without sub-sections is a link itself
  if (!subSections.length) {
    return reactive({
      id: `sidemenu-${section.slug}`,
      text: section.menu_title ?? section.title,
      to: { hash: `#section-${section.slug}` },
      active: computed(() => isCurrent(section.slug))
    })
  }
  return reactive({
    id: `sidemenu-${section.slug}`,
    text: section.title,
    expanded: route.hash
      ? subSections.some((sub) => isCurrent(sub.slug))
      : index === 0,
    active: computed(() => subSections.some((sub) => isCurrent(sub.slug))),
    menuItems: subSections.map((sub) => ({
      id: `sidemenu-${sub.slug}`,
      text: sub.menu_title ?? sub.title,
      to: { hash: `#section-${sub.slug}` },
      active: computed(() => isCurrent(sub.slug))
    }))
  })
})
</script>

<template>
  <DsfrSideMenu
    class="fr-sidemenu--sticky-full-height"
    heading-title="Sur cette page"
    title-tag="p"
    button-label="Sur cette page"
  >
    <DsfrSideMenuList id="thematique-sidemenu-list" :menu-items="menuItems" />
  </DsfrSideMenu>
</template>
