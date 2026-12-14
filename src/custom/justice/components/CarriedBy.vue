<script lang="ts" setup>
import { justiceConf } from '@/custom/justice/model/config'
import { useWebsiteConfig } from '@/utils/config'

// each institution's logo, linked to its site; the ministry as in the header (DSFR bloc-marque)
const { rf_title } = useWebsiteConfig()
</script>

<template>
  <!-- a lighter credits band: centered, smaller title than the content sections -->
  <section>
    <h2 class="fr-h4 fr-mb-4w text-center">Une plateforme portée par</h2>
    <ul class="carried-by-logos fr-raw-list" role="list">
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
          <p v-else class="fr-logo fr-mb-0" v-html="rf_title" />
        </a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.carried-by-logos {
  display: flex;
  flex-flow: row wrap;
  gap: 2.5rem 5rem;
  align-items: flex-end;
  justify-content: center;
}

/* logos, not text links: no DSFR underline nor new-window icon (the title says it) */
.carried-by-logos a {
  display: block;
  background-image: none;
}

.carried-by-logos a::after {
  content: none;
}

.carried-by-logos img {
  display: block;
  max-block-size: 80px;
  max-inline-size: 240px;
}
</style>
