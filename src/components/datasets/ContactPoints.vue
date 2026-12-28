<script setup lang="ts">
import { useContactPointStore } from '@/store/ContactPointStore'
import type { ContactPoint } from '@datagouv/components-next'
import { storeToRefs } from 'pinia'

const store = useContactPointStore()
const { roles } = storeToRefs(store)

defineProps({
  contactPoints: {
    type: Object as PropType<ContactPoint[]>,
    required: true
  }
})

const getRoleLabel = (roleId: string) => {
  const role = roles.value.find((role) => role.id === roleId)
  return role ? role.label : roleId
}

const getLink = (contactPoint: ContactPoint) => {
  if (contactPoint.email) {
    return `mailto:${contactPoint.email}`
  } else if (contactPoint.contact_form) {
    return contactPoint.contact_form
  }
  return undefined
}

onMounted(() => {
  store.loadRoles()
})
</script>

<template>
  <!-- TODO: use ContactPoint from @datagouv/components-next once released (> 1.6.0, datagouv/cdata#1405) -->
  <div class="space-y-1 text-sm/[22px] overflow-wrap-anywhere">
    <div
      v-for="contactPoint in contactPoints"
      :key="contactPoint.id"
      class="flex flex-wrap items-baseline gap-x-2 gap-y-1 min-w-0"
    >
      <component
        :is="getLink(contactPoint) ? 'a' : 'span'"
        :href="getLink(contactPoint)"
        :rel="getLink(contactPoint) ? 'ugc nofollow noopener' : undefined"
        :target="getLink(contactPoint) ? '_blank' : undefined"
        :class="{ 'metadata-link': getLink(contactPoint) }"
      >
        {{
          contactPoint.name ||
          contactPoint.email ||
          contactPoint.contact_form ||
          'Contact non renseigné'
        }}
      </component>
      <span class="sr-only">, </span>
      <span class="text-gray-secondary text-xs">
        {{ getRoleLabel(contactPoint.role) }}
      </span>
    </div>
  </div>
</template>
