<script lang="ts" setup>
withDefaults(
  defineProps<{
    title: string
    description?: string | null
    // 1 when the section is the page itself (thématique page)
    level?: 1 | 2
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
</script>

<template>
  <section>
    <!-- DSFR heading sizes, above the smaller global h1/h2 ones (src/assets/main.css) -->
    <component :is="`h${level}`" :class="['section-title', `fr-h${level}`]">
      {{ title }}
    </component>
    <p v-if="description" class="section-lead fr-text--lead">
      {{ description }}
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
