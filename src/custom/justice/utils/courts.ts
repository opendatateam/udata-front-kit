import type { JurisdictionLayer } from '@/custom/justice/components/JurisdictionMap.vue'
import {
  fetchResourceGeoJson,
  type MapFeature
} from '@/custom/justice/utils/geojson'

// jurisdiction contours of the sample dataset, one resource per court type
export const COURTS = [
  {
    id: 'tj',
    label: 'Tribunaux judiciaires',
    resource: 'e9fd69b3-f5d7-4c27-89bf-97989b201683'
  },
  {
    id: 'tp',
    label: 'Tribunaux de proximité',
    resource: '4314cf11-4385-45b9-95bc-962f94950525'
  },
  {
    id: 'cph',
    label: 'Conseils de prud’hommes',
    resource: 'eacc14d4-9845-41fe-9644-dedb5d171555'
  },
  {
    id: 'ca',
    label: 'Cours d’appel',
    resource: 'db341dde-27b2-4d08-af1f-f3a960fcfaa9'
  }
] as const

function asCourts(features: MapFeature[]): MapFeature[] {
  return features.map((feature, index) => ({
    type: 'Feature',
    id: String(feature.properties.code ?? index),
    properties: { nom: String(feature.properties.nom ?? '') },
    geometry: feature.geometry
  }))
}

// one map layer per court type
export async function fetchCourtLayers(): Promise<JurisdictionLayer[]> {
  const collections = await Promise.all(
    COURTS.map((court) => fetchResourceGeoJson(court.resource))
  )
  return COURTS.map((court, index) => ({
    id: court.id,
    label: court.label,
    features: asCourts(collections[index] ?? [])
  }))
}
