<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    title: string
    description?: string | null
    // 1 when the section is the page itself (thématique page)
    level?: 1 | 2 | 3 | 4
    loading?: boolean
    error?: boolean
    loadingLabel?: string
    errorLabel?: string
  }>(),
  {
    description: null,
    level: 2,
    loading: false,
    error: false,
    loadingLabel: 'Préparation des graphiques…',
    errorLabel: 'Les données n’ont pas pu être chargées.'
  }
)

// one lead paragraph per block of the description, split on blank lines
const paragraphs = computed(() =>
  props.description ? props.description.split(/\n\s*\n/) : []
)
</script>

<template>
  <section>
    <!-- DSFR heading sizes, above the smaller global h1/h2 ones (src/assets/main.css) -->
    <component :is="`h${level}`" :class="['section-title', `fr-h${level}`]">
      {{ title }}
    </component>
    <p
      v-for="(paragraph, index) in paragraphs"
      :key="index"
      :class="[
        'section-lead fr-text--lead',
        // page chapo: as far from the content as sections are from each other
        { 'fr-mb-6w': level === 1 && index === paragraphs.length - 1 }
      ]"
    >
      {{ paragraph }}
    </p>
    <p v-if="loading">{{ loadingLabel }}</p>
    <p v-else-if="error">{{ errorLabel }}</p>
    <slot v-else />
  </section>
</template>

<style scoped>
.section-title {
  text-wrap: balance;
}

.section-lead {
  max-inline-size: 52rem;
}
</style>
