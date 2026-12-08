<script setup lang="ts">
import type { SpatialCoverage } from '@/model/spatial'
import SpatialAPI from '@/services/api/SpatialAPI'
import { debounceWait } from '@/utils/config'
import { latestRequest } from '@/utils/request'
import { useDebounceFn } from '@vueuse/core'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxRoot
} from 'reka-ui'

const MIN_CHARS = 2
const MAX_RESULTS = 8

// short badge labels: names from /spatial/levels are too long (e.g. "Intercommunalité française (EPCI)")
const LEVEL_LABELS: Record<string, string> = {
  'country-group': 'Groupe de pays',
  country: 'Pays',
  'country-subset': 'Pays',
  'fr:region': 'Région',
  'fr:departement': 'Département',
  'fr:arrondissement': 'Arrondissement',
  'fr:epci': 'EPCI',
  'fr:canton': 'Canton',
  'fr:commune': 'Commune',
  'fr:iris': 'IRIS',
  'fr:collectivite': 'Collectivité'
}

const props = defineProps<{
  id: string
  label: string
  hint?: string
  placeholder?: string
  // restrict suggestions to these levels, OR-ed with these zone ids
  levels?: string[]
  zones?: string[]
}>()

const zone = defineModel<SpatialCoverage | null>({ default: null })

const api = new SpatialAPI()

const searchTerm = ref(zone.value?.name ?? '')
const results = ref<SpatialCoverage[]>([])
const isOpen = ref(false)
const isLoading = ref(false)

const isSelectedName = (q: string) => !!zone.value && q === zone.value.name
const hasQuery = computed(() => searchTerm.value.trim().length >= MIN_CHARS)
const statusText = computed(() => {
  const q = searchTerm.value.trim()
  if (!isOpen.value || !hasQuery.value || isSelectedName(q)) return ''
  if (isLoading.value) return 'Recherche en cours…'
  if (!results.value.length) return 'Aucun territoire ne correspond.'
  return `${results.value.length} territoire(s) trouvé(s).`
})

const suggestRequest = latestRequest()
const fetchSuggestions = useDebounceFn(
  async (q: string, isLatest: () => boolean) => {
    // superseded or cancelled while waiting for the debounce
    if (!isLatest()) return
    try {
      const zones = await api.suggestZones(q, {
        size: MAX_RESULTS,
        level: props.levels,
        zone: props.zones
      })
      if (isLatest()) results.value = zones
    } catch (error) {
      console.error('Territory suggest error', error)
      if (isLatest()) results.value = []
    } finally {
      if (isLatest()) isLoading.value = false
    }
  },
  debounceWait
)

// search term also changes on close, when reka resets it to the selected name
watch(searchTerm, (value) => {
  const q = value.trim()
  // invalidates in-flight and debounced requests
  const isLatest = suggestRequest()
  isLoading.value = false
  // keep results so reopening the list shows them
  if (isSelectedName(q)) return
  // text no longer matches the selection
  zone.value = null
  // drop previous results so Enter can't pick one while loading
  results.value = []
  if (q.length < MIN_CHARS) return
  isLoading.value = true
  fetchSuggestions(q, isLatest)
})

// external model changes; reka's own sync would also fire while typing and wipe the input
watch(zone, (value) => {
  if (!isOpen.value) searchTerm.value = value?.name ?? ''
})

onBeforeUnmount(suggestRequest)
</script>

<template>
  <!-- plain root: ComboboxRoot renders inside a fragment, which drops parent scoped styles -->
  <div class="fr-input-group territory-select">
    <ComboboxRoot
      v-model="zone"
      v-model:open="isOpen"
      by="id"
      ignore-filter
      :reset-search-term-on-select="false"
    >
      <label class="fr-label" :for="id">
        {{ label }}
        <span v-if="hint" class="fr-hint-text">{{ hint }}</span>
      </label>
      <ComboboxAnchor class="fr-input-wrap fr-icon-map-pin-2-line">
        <ComboboxInput
          :id="id"
          v-model="searchTerm"
          class="fr-input"
          autocomplete="off"
          :placeholder="placeholder"
          :display-value="(value: SpatialCoverage | null) => value?.name ?? ''"
        />
      </ComboboxAnchor>
      <p class="fr-sr-only" aria-live="polite">{{ statusText }}</p>
      <div v-show="isOpen && hasQuery" class="territory-select__popover">
        <ComboboxContent as="ul" :aria-label="label">
          <ComboboxItem
            v-for="result in results"
            :key="result.id"
            as="li"
            :value="result"
            :text-value="result.name"
          >
            <span>
              {{ result.name }}
              <span class="territory-select__code">({{ result.code }})</span>
            </span>
            <span class="fr-badge fr-badge--sm">
              {{ LEVEL_LABELS[result.level] ?? result.level }}
            </span>
          </ComboboxItem>
        </ComboboxContent>
        <p
          v-if="isLoading || !results.length"
          class="territory-select__status"
          aria-hidden="true"
        >
          {{ statusText }}
        </p>
        <p class="fr-message fr-message--info territory-select__info">
          Les données des territoires englobant la sélection sont aussi incluses
          (ex : région et France pour un département).
        </p>
      </div>
    </ComboboxRoot>
  </div>
</template>

<style scoped>
.territory-select {
  position: relative;
}

.territory-select :deep(.fr-input) {
  min-height: 3rem;
  font-size: 1.125rem;
}

.territory-select__popover {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 10;
  margin-top: 0.25rem;
  background-color: var(--background-overlap-grey);
  box-shadow: 0 6px 18px 0 rgb(0 0 18 / 16%);
}

.territory-select__popover :deep(ul) {
  margin: 0;
  padding: 0;
  list-style: none;
}

.territory-select__popover :deep(li) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: 3rem;
  margin: 0;
  padding: 0.75rem 1rem;
  box-shadow: inset 0 -1px 0 0 var(--border-default-grey);
  cursor: pointer;
}

.territory-select__popover :deep(li:hover),
.territory-select__popover :deep(li[data-highlighted]) {
  background-color: var(--background-overlap-grey-hover);
}

.territory-select__code,
.territory-select__status {
  color: var(--text-mention-grey);
}

.territory-select__status {
  margin: 0;
  padding: 0.75rem 1rem;
  box-shadow: inset 0 -1px 0 0 var(--border-default-grey);
}

.territory-select__info {
  margin: 0;
  padding: 0.75rem 1rem;
}
</style>
