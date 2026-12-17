<script setup lang="ts">
import { fromMarkdown } from '@/utils'
import {
  DescriptionListDetails,
  DescriptionListTerm,
  MetadataEmptyValue
} from '@datagouv/components-next'

defineProps<{
  title: string
  value?: string | null
  // spans both columns of the description list
  isRow?: boolean
  isMarkdown?: boolean
}>()
</script>

<template>
  <!-- eslint-disable vue/no-v-html -->
  <div :class="{ 'sm:col-span-2': isRow }">
    <DescriptionListTerm>{{ title }}</DescriptionListTerm>
    <DescriptionListDetails>
      <slot v-if="$slots.default" />
      <MetadataEmptyValue v-else-if="!value" />
      <div
        v-else-if="isMarkdown"
        class="markdown"
        v-html="fromMarkdown(value).html"
      />
      <template v-else>{{ value }}</template>
    </DescriptionListDetails>
  </div>
</template>

<style scoped>
:deep(.markdown > p) {
  margin-block-end: 0.5em;
  font-size: 0.875rem;
  line-height: 1.375rem;
}
</style>
