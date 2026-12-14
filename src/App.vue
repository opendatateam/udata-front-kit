<script setup lang="ts">
import { Toaster } from '@datagouv/components-next'

import config from '@/config'

import { DsfrFooter } from '@gouvminint/vue-dsfr'
import HeaderComponent from './components/header/HeaderComponent.vue'
import type { InfoToAnnounce } from './components/LiveRegion.vue'
import LiveRegion from './components/LiveRegion.vue'
import SkipLinks, { type SkipLinksProps } from './components/SkipLinks.vue'
import SurveyModal from './components/SurveyModal.vue'
import {
  AccessibilityPropertiesKey,
  type AccessibilityPropertiesType
} from './model/injectionKeys'
import { useUserStore } from './store/UserStore'
import { fromMarkdown } from './utils'
import { useWebsiteConfig } from './utils/config'

const userStore = useUserStore()
const route = useRoute()
const isNoticeClosed = ref(false)

const liveInfos: Ref<InfoToAnnounce[] | undefined> = ref()

const noticeContent = computed(() => {
  if (!config.website.notice?.display) return
  return fromMarkdown(config.website.notice?.content, true).html
})

const siteID = config.site_id
const isLoggedIn = computed(() => userStore.$state.isLoggedIn)
const hideHeaderSearch = computed(
  () => route.name === 'home' && !!config.website.header.search.hide_on_home
)

// on mobile, the header menu and search live in modals only opened by their header buttons
// focus the button first so the modal returns focus to it when closing
const openMobileModal = (buttonSelector: string) => (event: MouseEvent) => {
  const button = document.querySelector<HTMLButtonElement>(buttonSelector)
  if (button?.checkVisibility()) {
    event.preventDefault()
    button.focus()
    button.click()
  }
}

const skipLinks = computed<SkipLinksProps['links']>(() => [
  {
    id: 'main-content',
    text: 'Aller au contenu'
  },
  {
    id: 'main-nav',
    text: 'Aller au menu principal',
    onClick: openMobileModal('header #button-menu')
  },
  ...(config.website.header.search.display && !hideHeaderSearch.value
    ? [
        {
          id: 'header-searchbar',
          text: 'Aller à la recherche',
          onClick: openMobileModal('header .fr-btn--search')
        }
      ]
    : []),
  {
    id: 'footer',
    text: 'Aller au pied de page'
  }
])

const userName = computed(() => userStore.userName)
const quickLinks = computed(() => {
  const headerButton = config.website.header.button.display
    ? {
        label: config.website.header.button.label,
        icon: 'fr-icon-lightbulb-line',
        href: config.website.header.button.link,
        iconRight: true
      }
    : null

  const adminShorcut =
    config.website.header.admin_shortcut && isLoggedIn.value
      ? {
          label: 'Administration',
          icon: 'fr-icon-settings-5-line',
          href: `${config.datagouvfr.base_url}/admin`,
          iconRight: true
        }
      : null

  const userProfile = isLoggedIn.value
    ? {
        button: true,
        disabled: true,
        label: userName.value,
        icon: 'fr-icon-account-circle-line',
        iconRight: true
      }
    : null

  const logLink = config.website.oauth_option
    ? {
        label: isLoggedIn.value ? 'Déconnexion' : 'Se connecter',
        icon: isLoggedIn.value
          ? 'fr-icon-logout-box-r-line'
          : 'fr-icon-account-circle-line',
        to: isLoggedIn.value ? '/logout' : '/login',
        iconRight: true
      }
    : null

  const buttons = [userProfile, headerButton, adminShorcut, logLink]

  return buttons.filter((button) => button !== null)
})

onMounted(() => {
  userStore.init()
})

const { footer, rf_title, title } = useWebsiteConfig()
const { logo, phrase, external_links, mandatory_links, link_lists, partners } =
  footer

const skipLinksComp =
  useTemplateRef<InstanceType<typeof SkipLinks>>('skipLinksComp')

const setAccessibilityProperties: AccessibilityPropertiesType = (
  title,
  focus = true,
  messages = []
): void => {
  // announce page title to screen reader
  if (title) {
    liveInfos.value = [
      { text: `Page ${title} | ${config.website.title}` },
      ...messages
    ]
  }
  // focus skip link container
  if (focus && skipLinksComp.value?.skipLinkList) {
    skipLinksComp.value.skipLinkList.focus()
  }
}

provide(AccessibilityPropertiesKey, setAccessibilityProperties)
</script>

<template>
  <Toaster rich-colors />
  <div id="tooltips" />
  <!-- fullscreen mode is responsible for its own skiplinks -->
  <SkipLinks
    v-if="!route.meta.fullscreen"
    ref="skipLinksComp"
    :links="skipLinks"
  />
  <LiveRegion v-if="liveInfos" :infos="liveInfos" aria-live-mode="assertive" />
  <DsfrNotice
    v-if="!route.meta.fullscreen && !isNoticeClosed && noticeContent"
    :closeable="config.website.notice?.closeable ? true : undefined"
    @close="isNoticeClosed = true"
  >
    <!-- eslint-disable-next-line vue/no-v-html -->
    <span v-html="noticeContent"></span>
  </DsfrNotice>
  <HeaderComponent
    v-if="!route.meta.fullscreen"
    :user-name="userName"
    :quick-links="quickLinks"
    :hide-search="hideHeaderSearch"
  />

  <main id="main-content" :class="siteID" role="main" tabindex="-1">
    <RouterView />
  </main>

  <DsfrFooter
    v-if="!route.meta.fullscreen"
    :class="[siteID, 'fr-mt-16w']"
    tabindex="-1"
    :logo-text="rf_title"
    :operator-img-src="logo?.src"
    :operator-img-style="{
      height: logo?.height,
      width: logo?.width
    }"
    :operator-to="logo?.href"
    :operator-img-alt="logo?.alt"
    :desc-text="phrase"
    :ecosystem-links="external_links"
    :mandatory-links="mandatory_links"
    :partners="
      partners && {
        title: partners.title,
        mainPartner: partners.main,
        subPartners: partners.sub
      }
    "
    :home-title="`Retour à l'accueil du site - ${title}`"
  >
    <!-- only when set: any slot content, even empty, shows the top band -->
    <template v-if="link_lists?.length" #footer-link-lists>
      <div
        v-for="list in link_lists"
        :key="list.title"
        class="fr-col-12 fr-col-sm-3 fr-col-md-2"
      >
        <h3 class="fr-footer__top-cat">{{ list.title }}</h3>
        <ul class="fr-footer__top-list">
          <li v-for="link in list.links" :key="link.href">
            <a
              class="fr-footer__top-link"
              :href="link.href"
              :title="link.title"
              target="_blank"
              rel="noopener"
            >
              {{ link.label }}
            </a>
          </li>
        </ul>
      </div>
    </template>
  </DsfrFooter>
  <SurveyModal />
</template>

<!-- global styles -->
<style>
.tiles-list {
  list-style-type: none;
}
.justify-end {
  justify-content: flex-end;
}

.fr-footer__brand-link {
  box-sizing: content-box;
}
.fr-footer__logo {
  max-width: 100%;
}
.culture.fr-mt-16w {
  margin-top: 0 !important;
}
/* footer partners: no DSFR grey frame, bottom-aligned, sized as the homepage band */
.justice .fr-footer__partners .fr-footer__logo {
  box-shadow: none;
  max-block-size: 80px;
  max-inline-size: 240px;
}
@media (min-width: 36em) {
  .justice .fr-footer__partners-sub > ul {
    align-items: flex-end;
  }
}
</style>
