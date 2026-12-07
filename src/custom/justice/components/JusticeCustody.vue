<script lang="ts" setup>
import { computed, ref } from 'vue'

import ChoroplethMap from '@/custom/justice/components/ChoroplethMap.vue'
import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import VizCard from '@/custom/justice/components/VizCard.vue'
import {
  BLUE,
  integerFormat,
  PURPLE,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'
import { SAMPLE_DATASET_ID } from '@/custom/justice/utils/dataset'
import {
  fetchResourceGeoJson,
  type MapFeature
} from '@/custom/justice/utils/geojson'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import {
  asNumber,
  fetchResourceRows,
  type TabularRow
} from '@/custom/justice/utils/tabular'

const SERIES_RESOURCE = '0eb7b9de-9ba4-4311-856c-152e2b957b23'
const TERRITORY_RESOURCE = '11a294e4-604f-406d-949b-4ecb6a7212b1'
const GEOJSON_RESOURCE = 'ff5d71ac-2ee0-440b-862e-be17efe45876'

const METRICS = [
  { id: 'personnes_ecrouees', label: 'Personnes écrouées' },
  { id: 'dont_personnes_detenues', label: 'Personnes détenues' },
  {
    id: 'personnes_suivies_en_milieu_ouvert',
    label: 'Personnes en milieu ouvert'
  },
  { id: 'total', label: 'Total' }
]

const series = ref<TabularRow[]>([])
const territories = ref<MapFeature[]>([])

const yearLabels = computed(() =>
  series.value.map((row) => String(row.date).slice(0, 4))
)

const custodySeries = computed<ChartSeries[]>(() => [
  {
    label: 'Personnes écrouées',
    color: BLUE,
    data: series.value.map((row) => asNumber(row.personnes_ecrouees))
  },
  {
    label: 'Personnes en milieu ouvert',
    color: PURPLE,
    data: series.value.map((row) =>
      asNumber(row.personnes_suivies_en_milieu_ouvert)
    )
  }
])

const headline = computed(() => {
  const latest = [...series.value]
    .reverse()
    .find((row) => asNumber(row.total) != null)
  const total = latest ? asNumber(latest.total) : null
  if (!latest || total == null) return 'Écrou et milieu ouvert'
  return `${integerFormat.format(total)} personnes en ${String(latest.date).slice(0, 4)}`
})

function joinTerritories(features: MapFeature[], rows: TabularRow[]) {
  const byDisp = new Map<string, TabularRow>()
  for (const row of rows) {
    const disp = String(row.disp ?? '').trim()
    if (!disp || disp.toLowerCase() === 'total') continue
    byDisp.set(disp, row)
  }
  return features.map((feature) => {
    const row = byDisp.get(String(feature.properties.nom_court ?? '').trim())
    return {
      ...feature,
      properties: {
        nom: String(feature.properties.nom ?? ''),
        nom_court: String(feature.properties.nom_court ?? ''),
        personnes_ecrouees: asNumber(row?.personnes_ecrouees),
        dont_personnes_detenues: asNumber(row?.dont_personnes_detenues),
        personnes_suivies_en_milieu_ouvert: asNumber(
          row?.personnes_suivies_en_milieu_ouvert
        ),
        total: asNumber(row?.total)
      }
    }
  })
}

const { loading, error } = useSectionLoader(async () => {
  const [seriesRows, territoryRows, features] = await Promise.all([
    fetchResourceRows(SERIES_RESOURCE),
    fetchResourceRows(TERRITORY_RESOURCE),
    fetchResourceGeoJson(GEOJSON_RESOURCE)
  ])
  series.value = [...seriesRows]
    .filter((row) => String(row.date).slice(0, 4) !== '2026')
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
  territories.value = joinTerritories(features, territoryRows)
})
</script>

<template>
  <JusticeSection
    title="Combien de personnes sont suivies par l’administration pénitentiaire ?"
    description="Une personne sous écrou ou poursuivie n'est pas nécessairement incarcérée. Selon sa situation, elle peut être détenue en établissement pénitentiaire, placée sous surveillance électronique à domicile, ou exécuter sa peine/mesure en milieu ouvert sous le suivi du SPIP."
    :loading="loading"
    :error="error"
  >
    <VizCard
      :dataset-id="SAMPLE_DATASET_ID"
      :resource-id="SERIES_RESOURCE"
      :title="headline"
      source-id="sources-main-justice"
      source="Chaque barre additionne les personnes écrouées et les personnes suivies en milieu ouvert. Les personnes détenues font partie des personnes écrouées : elles ne sont pas empilées en plus. L’année 2026 n’est pas affichée : le milieu ouvert n’y est pas encore renseigné."
    >
      <TimeSeriesChart
        :labels="yearLabels"
        :series="custodySeries"
        stacked
        stack-total
        :x-every="5"
        y-title="Nombre de personnes"
        accessible-label="Histogramme empilé, année par année, des personnes écrouées et des personnes suivies en milieu ouvert"
        :height="420"
      />
    </VizCard>
    <div class="fr-mt-4w">
      <p>
        <em
          >Environ deux personnes sur trois sont suivies en milieu ouvert, hors
          détention.</em
        >
      </p>
    </div>
    <VizCard
      :dataset-id="SAMPLE_DATASET_ID"
      :resource-id="TERRITORY_RESOURCE"
      class="fr-mt-4w"
      title="Répartition de la population pénitentiaire"
      source-id="sources-main-justice-carte"
      source="Chaque direction est colorée selon le nombre de personnes pour l’indicateur choisi. L’outre-mer est accessible par le bouton dédié."
    >
      <ChoroplethMap
        :features="territories"
        :metrics="METRICS"
        accessible-label="Carte des directions interrégionales des services pénitentiaires"
      />
    </VizCard>
  </JusticeSection>
</template>
