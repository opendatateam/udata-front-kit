<script lang="ts" setup>
import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import { justiceConf } from '@/custom/justice/model/config'
import { useWebsiteConfig } from '@/utils/config'

// each institution's logo, linked to its site; the ministry as in the header (DSFR bloc-marque)
const { rf_title } = useWebsiteConfig()
</script>

<template>
  <JusticeSection title="Une plateforme portée par">
    <ul class="logos fr-raw-list" role="list">
      <li v-for="institution in justiceConf.carried_by" :key="institution.name">
        <a
          :href="institution.url"
          :title="`${institution.name} - nouvelle fenêtre`"
          target="_blank"
          rel="noopener"
        >
          <img
            v-if="institution.logo"
            :src="institution.logo"
            :alt="institution.name"
          />
          <!-- eslint-disable-next-line vue/no-v-html -->
          <p v-else class="fr-logo" v-html="rf_title" />
        </a>
      </li>
    </ul>
  </JusticeSection>
</template>

<style scoped>
.logos {
  display: flex;
  flex-flow: row wrap;
  gap: 2.5rem;
  align-items: center;
}

/* logos, not text links: no DSFR underline nor new-window icon (the title says it) */
.logos a {
  display: block;
  background-image: none;
}

.logos a::after {
  content: none;
}

.logos img {
  display: block;
  max-block-size: 80px;
  max-inline-size: 320px;
}
</style>
