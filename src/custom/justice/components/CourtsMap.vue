<script lang="ts" setup>
import { type GeoJSONSource, type MapGeoJSONFeature } from 'maplibre-gl'
import { onMounted, onUnmounted, ref, watch } from 'vue'

import { BLUE, PURPLE } from '@/custom/justice/utils/chartTheme'
import {
  bindHoverPopup,
  mountFranceMap,
  popupLines,
  type FranceMap
} from '@/custom/justice/utils/franceMap'
import type { LngLatBounds, MapFeature } from '@/custom/justice/utils/geojson'

// one map of court contours, the main one (framed on `bounds` at each change) or a fixed inset
const props = defineProps<{
  features: MapFeature[]
  bounds: LngLatBounds | null
  inset?: boolean
  accessibleLabel: string
}>()

const container = ref<HTMLDivElement | null>(null)
let mapHandle: FranceMap | null = null
let clearHover = () => {}

function initMap() {
  if (!mapHandle) return
  const { map } = mapHandle
  map.addSource('courts', {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: props.features }
  })
  map.addLayer({
    id: 'courts-fill',
    type: 'fill',
    source: 'courts',
    paint: {
      'fill-color': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        BLUE,
        PURPLE
      ],
      'fill-opacity': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        0.92,
        0.45
      ]
    }
  })
  map.addLayer({
    id: 'courts-line',
    type: 'line',
    source: 'courts',
    paint: {
      'line-color': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        BLUE,
        '#ffffff'
      ],
      'line-width': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        2.5,
        0.8
      ]
    }
  })
  clearHover = bindHoverPopup(mapHandle, 'courts', 'courts-fill', popupContent)
  if (!props.inset && props.bounds) {
    map.fitBounds(props.bounds, { padding: 32, animate: false })
  }
}

function popupContent(feature: MapGeoJSONFeature): HTMLElement {
  return popupLines([String(feature.properties?.nom ?? '')])
}

watch(
  () => props.features,
  (features) => {
    const map = mapHandle?.map
    if (!map?.isStyleLoaded()) return
    clearHover()
    const source = map.getSource('courts')
    if (source?.type === 'geojson') {
      ;(source as GeoJSONSource).setData({
        type: 'FeatureCollection',
        features
      })
    }
    if (!props.inset && props.bounds) {
      map.fitBounds(props.bounds, { padding: 32, animate: true })
    }
  }
)

onMounted(() => {
  if (!container.value) return
  mapHandle = mountFranceMap(
    container.value,
    props.inset && props.bounds ? props.bounds : undefined
  )
  mapHandle.map.on('load', initMap)
})

onUnmounted(() => {
  mapHandle?.destroy()
  mapHandle = null
})
</script>

<template>
  <div
    ref="container"
    :class="['france-map', { 'france-map--inset': inset }]"
    role="application"
    :aria-label="accessibleLabel"
  />
</template>
