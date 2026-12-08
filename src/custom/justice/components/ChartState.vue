<script lang="ts" setup>
// shows the chart once its data is loaded, a message otherwise
defineProps<{
  loading: boolean
  error: boolean
}>()
</script>

<template>
  <p v-if="loading" class="fr-text--sm fr-mb-0">Préparation du graphique…</p>
  <p v-else-if="error" class="fr-text--sm fr-mb-0">
    Les données n’ont pas pu être chargées.
  </p>
  <slot v-else />
</template>
