<script lang="ts" setup>
import { useWebsiteConfig } from '@/utils/config'
import { useSimpleSearch } from '@/utils/search'
import { DsfrHeader, type DsfrHeaderProps } from '@gouvminint/vue-dsfr'
import Navigation from '../NavigationComponent.vue'

type Props = {
  userName: string | undefined
  hideSearch?: boolean
}

withDefaults(defineProps<DsfrHeaderProps & Props>(), {
  operatorImgAlt: '',
  operatorImgStyle: () => ({}),
  searchLabel: 'Rechercher',
  quickLinks: () => [],
  hideSearch: false
})

const { query, doSearch, preventEnterSubmit } = useSimpleSearch({
  trackingSource: () => 'En-tête'
})

// DsfrHeader does not expose its hidemodal function, close the mobile modal through its button
const headerRef = useTemplateRef<ComponentPublicInstance>('headerRef')

const onSearch = (q: string) => {
  doSearch(q)
  headerRef.value?.$el.querySelector('#close-button')?.click()
}

const { header, rf_title, title } = useWebsiteConfig()
const { logo, title_image, description, beta, search } = header
</script>

<template>
  <!-- FIXME: upstream vue-dsfr bug, DsfrHeader moves focus to the close button when opening the mobile menu modal but not the search modal -->
  <DsfrHeader
    ref="headerRef"
    v-model="query"
    home-to="/"
    :logo-text="rf_title"
    :service-title="title_image ? undefined : title"
    :service-description="description"
    :quick-links
    :show-search="search.display && !hideSearch"
    searchbar-id="header-select-search"
    :search-label="searchLabel"
    :placeholder="searchLabel"
    :home-label="`Retour à l'accueil du site - ${title}`"
    :show-beta="beta"
    @keydown.enter="preventEnterSubmit"
    @search="onSearch"
  >
    <!-- needed because of logo + title image -->
    <template v-if="logo || title_image" #operator>
      <div v-if="logo">
        <img
          class="fr-responsive-img header-logo"
          :src="logo.src"
          alt=""
          :style="operatorImgStyle"
          :height="logo.height"
          :width="logo.width"
        />
      </div>
      <div v-if="title_image">
        <img
          class="fr-responsive-img title-image"
          :src="title_image.src"
          :alt="title"
          :height="title_image.height"
          :width="title_image.width"
        />
      </div>
    </template>

    <!-- @vue-ignore FIXME: upstream bug, hidemodal is not typed in DsfrHeader slot props -->
    <template #mainnav="{ hidemodal }">
      <Navigation :on-click="hidemodal" />
    </template>
  </DsfrHeader>
</template>

<style scoped>
.header-logo,
.title-image {
  /* take values from config */
  --width: v-bind(logo?.width);
  --height: v-bind(logo?.height);
  /* if no cusotm values limit height to 35px */
  inline-size: var(--width, auto);
  block-size: var(--height, 35px);
  /* keep the original image ratio in case of wrong values */
  object-fit: contain;
}

.title-image {
  --width: v-bind(title_image?.width);
  --height: v-bind(title_image?.height);
}
:deep(.fr-header__brand-top) {
  flex-wrap: wrap;

  .fr-header__operator {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  @media (max-width: 62em) {
    /* only reorder when an operator block actually exists */
    &:has(.fr-header__operator) {
      .fr-header__operator {
        flex: 1 1 100%;
        padding-top: 0;
        order: 3;
      }
      .fr-header__navbar {
        margin-right: 0;
        align-self: center;
        order: 2;
      }
    }
  }
}
/* override green beta badge */
:deep(.fr-header__service .fr-badge) {
  background-color: var(--background-contrast-blue-cumulus);
  color: var(--text-label-blue-cumulus);
}
/* DsfrHeader renders menu content in the mobile search modal too, 
  while DSFR only shows the search bar there -> align to DSFR */
:deep(
  #header-navigation:has(.fr-search-bar) :is(#main-nav, .fr-header__menu-links)
) {
  display: none;
}
/* DsfrHeader centers the mobile search bar in a flex wrapper, 
  while DSFR makes it full width -> align to DSFR */
:deep(#header-navigation .fr-search-bar) {
  inline-size: 100%;
}
</style>
