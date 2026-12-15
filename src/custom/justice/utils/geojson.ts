import type { Feature, MultiPolygon, Polygon } from 'geojson'

import { useDatasetStore } from '@/store/DatasetStore'

export type MapGeometry = Polygon | MultiPolygon

export type MapFeature = Feature<
  MapGeometry,
  Record<string, string | number | null>
>

export type LngLatBounds = [[number, number], [number, number]]

export async function fetchResourceGeoJson(
  resourceId: string
): Promise<MapFeature[]> {
  const meta = await useDatasetStore().loadResource(resourceId, {
    toasted: false,
    // authenticated: the resource's dataset may still be private
    authenticated: true
  })
  const fileUrl = meta.resource?.url
  if (!fileUrl) throw new Error('GeoJSON URL missing')
  const fileResponse = await fetch(fileUrl)
  if (!fileResponse.ok) throw new Error(`GeoJSON ${fileResponse.status}`)
  const collection = (await fileResponse.json()) as {
    features: Array<{
      id?: string | number
      properties?: Record<string, string | number | null>
      geometry: MapGeometry
    }>
  }
  return collection.features.map((feature) => ({
    type: 'Feature',
    id: feature.id == null ? undefined : String(feature.id),
    properties: feature.properties ?? {},
    geometry: feature.geometry
  }))
}

export function boundsOf(
  features: Array<{ geometry: MapGeometry }>,
  keep: (lon: number, lat: number) => boolean = () => true
): LngLatBounds | null {
  let minLon = 180
  let minLat = 90
  let maxLon = -180
  let maxLat = -90
  let found = false
  const visit = (coords: unknown) => {
    if (!Array.isArray(coords)) return
    if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
      const lon = coords[0]
      const lat = coords[1]
      if (!keep(lon, lat)) return
      found = true
      minLon = Math.min(minLon, lon)
      minLat = Math.min(minLat, lat)
      maxLon = Math.max(maxLon, lon)
      maxLat = Math.max(maxLat, lat)
      return
    }
    for (const child of coords) visit(child)
  }
  for (const feature of features) visit(feature.geometry.coordinates)
  if (!found) return null
  return [
    [minLon, minLat],
    [maxLon, maxLat]
  ]
}

export function metroBounds(
  features: Array<{ geometry: MapGeometry }>
): LngLatBounds | null {
  return boundsOf(
    features,
    (lon, lat) => lon >= -12 && lon <= 15 && lat >= 40 && lat <= 52
  )
}

// the DROM covered by the court data, each on its own map inset; frames with some sea, inside Plan IGN's coverage (white tiles beyond)
export const OVERSEAS: { id: string; label: string; bounds: LngLatBounds }[] = [
  {
    id: 'guadeloupe',
    label: 'Guadeloupe',
    bounds: [
      [-61.9, 15.82],
      [-60.95, 16.55]
    ]
  },
  {
    id: 'martinique',
    label: 'Martinique',
    bounds: [
      [-61.3, 14.35],
      [-60.75, 14.92]
    ]
  },
  {
    id: 'guyane',
    label: 'Guyane',
    bounds: [
      [-54.6, 2.1],
      [-51.6, 5.8]
    ]
  },
  {
    id: 'reunion',
    label: 'La Réunion',
    bounds: [
      [55.15, -21.44],
      [55.87, -20.82]
    ]
  },
  {
    id: 'mayotte',
    label: 'Mayotte',
    bounds: [
      [44.93, -13.08],
      [45.34, -12.56]
    ]
  }
]

// width / height of bounds on a Web Mercator map
export function mercatorAspect([[west, south], [east, north]]: LngLatBounds) {
  const y = (lat: number) =>
    Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))
  return ((east - west) * Math.PI) / 180 / (y(north) - y(south))
}
