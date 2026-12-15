<script lang="ts" setup>
import { computed } from 'vue'

import CourtsMap from '@/custom/justice/components/CourtsMap.vue'
import {
  mercatorAspect,
  metroBounds,
  OVERSEAS,
  type MapFeature
} from '@/custom/justice/utils/geojson'

export type JurisdictionLayer = {
  id: string
  label: string
  features: MapFeature[]
}

const props = defineProps<{
  layers: JurisdictionLayer[]
}>()

const selected = defineModel<string>('selected', { required: true })

// insets share a height, their width follows their territory's shape
const INSET_HEIGHT = 140

const selectedLayer = computed(
  () =>
    props.layers.find((layer) => layer.id === selected.value) ?? props.layers[0]
)

const features = computed(() => selectedLayer.value?.features ?? [])

const layerLabel = computed(
  () => selectedLayer.value?.label.toLowerCase() ?? 'juridictions'
)
</script>

<template>
  <ul
    class="fr-btns-group fr-btns-group--inline-sm fr-mb-2w"
    role="group"
    aria-label="Type de juridiction"
  >
    <li v-for="layer in layers" :key="layer.id">
      <button
        type="button"
        class="fr-btn"
        :class="{ 'fr-btn--secondary': selected !== layer.id }"
        :aria-pressed="selected === layer.id"
        @click="selected = layer.id"
      >
        {{ layer.label }}
      </button>
    </li>
  </ul>
  <!-- wide screens: the Hexagone with the DROM beside it, which would otherwise show half of Europe -->
  <div v-if="features.length" class="maps">
    <CourtsMap
      :features="features"
      :bounds="metroBounds(features)"
      :accessible-label="`Carte des ${layerLabel}, Hexagone`"
    />
    <div>
      <!-- each DROM on its own small map, at its own scale -->
      <ul class="overseas fr-raw-list" role="list">
        <li v-for="territory in OVERSEAS" :key="territory.id">
          <p class="fr-text--sm fr-mb-1v">{{ territory.label }}</p>
          <CourtsMap
            :features="features"
            :bounds="territory.bounds"
            inset
            :style="{
              height: `${INSET_HEIGHT}px`,
              width: `${Math.round(INSET_HEIGHT * mercatorAspect(territory.bounds))}px`
            }"
            :accessible-label="`Carte des ${layerLabel}, ${territory.label}`"
          />
        </li>
      </ul>
      <p class="scale-note fr-text--xs fr-mt-1w fr-mb-0">
        Outre-mer : chaque territoire à sa propre échelle.
      </p>
    </div>
  </div>
</template>

<style scoped>
.maps {
  display: grid;
  gap: 1rem 1.5rem;
}

@media (min-width: 62em) {
  .maps {
    grid-template-columns: 2fr 1fr;
    align-items: start;
  }
}

.scale-note {
  color: var(--text-mention-grey);
}

.overseas {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 1.5rem;
}

/* the hovered inset above its neighbours, for its popup */
.overseas li:hover {
  position: relative;
  z-index: 1;
}
</style>
