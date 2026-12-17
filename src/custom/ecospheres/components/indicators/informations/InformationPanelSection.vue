<script setup lang="ts">
import { DescriptionList, MetadataTitle } from '@datagouv/components-next'

defineProps<{ title: string }>()
</script>

<template>
  <!-- TODO: use MetadataSection from @datagouv/components-next once released (> 1.6.0, datagouv/cdata#1404) -->
  <section class="grid gap-6 py-8">
    <MetadataTitle>{{ title }}</MetadataTitle>
    <div v-if="$slots.description" class="text-sm text-gray-title">
      <slot name="description" />
    </div>
    <DescriptionList>
      <slot />
    </DescriptionList>
  </section>
</template>
