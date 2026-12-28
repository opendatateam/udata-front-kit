<script setup lang="ts">
import { fromMarkdown } from '@/utils'
import {
  DescriptionListDetails,
  DescriptionListTerm,
  MetadataEmptyValue
} from '@datagouv/components-next'

interface Props {
  title: string
  items: string[] | undefined
}

defineProps<Props>()
</script>

<template>
  <!-- eslint-disable vue/no-v-html -->
  <!-- Free text, often long: the row spans both columns of the description list -->
  <div class="sm:col-span-2">
    <DescriptionListTerm>{{ title }}</DescriptionListTerm>
    <DescriptionListDetails>
      <ul v-if="items && items.length > 1" class="fr-mb-0">
        <li
          v-for="item in items"
          :key="item"
          v-html="fromMarkdown(item, true).html"
        />
      </ul>
      <div
        v-else-if="items?.length === 1"
        v-html="fromMarkdown(items[0], true).html"
      />
      <MetadataEmptyValue v-else />
    </DescriptionListDetails>
  </div>
  <!-- eslint-enable vue/no-v-html -->
</template>
