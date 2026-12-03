<script lang="ts" setup>
interface SkipLinksProps {
  links: {
    id: string
    text: string
    onClick?: (event: MouseEvent) => void
  }[]
}

export type { SkipLinksProps }

defineProps<SkipLinksProps>()

const skipLinkList = useTemplateRef<HTMLElement>('skipLinkList')

defineExpose({
  skipLinkList
})
</script>

<template>
  <div class="fr-skiplinks">
    <nav
      ref="skipLinkList"
      class="fr-container"
      role="navigation"
      aria-label="Accès rapide"
      tabindex="-1"
    >
      <ul class="fr-skiplinks__list" role="list">
        <li v-for="link of links" :key="link.id">
          <a class="fr-link" :href="`#${link.id}`" @click="link.onClick">{{
            link.text
          }}</a>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
/* the nav gets focus on each page change, only show the links when one of them is keyboard focused */
.fr-skiplinks:focus-within:not(:has(.fr-link:focus-visible)) {
  opacity: 0;
  position: absolute;
  transform: translateY(-100%);
}
</style>
