<script setup lang="ts">
import { ref } from 'vue'

import DesignExample from '@/components/design/DesignExample.vue'
import DesignGroup from '@/components/design/DesignGroup.vue'
import DesignSection from '@/components/design/DesignSection.vue'
import ChartState from '@/custom/justice/components/ChartState.vue'
import ChoroplethMap from '@/custom/justice/components/ChoroplethMap.vue'
import HorizontalBars from '@/custom/justice/components/HorizontalBars.vue'
import JurisdictionMap, {
  type JurisdictionLayer
} from '@/custom/justice/components/JurisdictionMap.vue'
import KeyFigureCard from '@/custom/justice/components/KeyFigureCard.vue'
import PieChart from '@/custom/justice/components/PieChart.vue'
import ResourceTable from '@/custom/justice/components/ResourceTable.vue'
import TimeSeriesChart from '@/custom/justice/components/TimeSeriesChart.vue'
import VizCard from '@/custom/justice/components/VizCard.vue'
import {
  BLUE,
  PURPLE,
  RED,
  TEAL,
  VIZ_HEIGHT,
  type ChartSeries,
  type PieSlice
} from '@/custom/justice/utils/chartTheme'
import { COURTS, fetchCourtLayers } from '@/custom/justice/utils/courts'
import {
  fetchResourceGeoJson,
  type MapFeature
} from '@/custom/justice/utils/geojson'
import { useSectionLoader } from '@/custom/justice/utils/sectionLoader'
import type { TabularRow } from '@/custom/justice/utils/tabular'

// fictitious values, neutral labels so they can't pass for real figures
const YEARS = ['2020', '2021', '2022', '2023', '2024', '2025']

const groupedSeries: ChartSeries[] = [
  { label: 'Série A', color: BLUE, data: [120, 135, 140, 150, 148, 160] },
  { label: 'Série B', color: PURPLE, data: [110, 130, 138, 142, 150, 152] }
]

const stackedSeries: ChartSeries[] = [
  { label: 'Catégorie 1', color: BLUE, data: [60, 62, 65, 70, 72, 75] },
  { label: 'Catégorie 2', color: PURPLE, data: [30, 28, 32, 35, 33, 36] },
  { label: 'Catégorie 3', color: TEAL, data: [10, 12, null, 14, 15, 15] }
]

// the third category starts later: a 0 before, as for a procedure not existing yet
const areaSeries: ChartSeries[] = [
  {
    label: 'Catégorie 1',
    color: BLUE,
    kind: 'area',
    data: [60, 58, 55, 52, 50, 48]
  },
  {
    label: 'Catégorie 2',
    color: PURPLE,
    kind: 'area',
    data: [30, 32, 33, 35, 36, 38]
  },
  {
    label: 'Catégorie 3',
    color: TEAL,
    kind: 'area',
    data: [0, 0, 8, 12, 15, 18]
  }
]

const lineSeries: ChartSeries[] = [
  {
    label: 'Série A',
    color: BLUE,
    kind: 'line',
    data: [14.2, 14.8, 15.1, 15.6, 15.3, 15.0]
  },
  {
    label: 'Série B',
    color: RED,
    kind: 'line',
    data: [2.5, 2.7, 2.6, 2.8, 2.7, 2.6]
  }
]

const panelSeries: ChartSeries[] = [
  { label: 'Effectif', color: BLUE, data: [100, 105, 110, 108, 115, 120] },
  {
    label: 'Taux',
    color: RED,
    kind: 'line',
    panel: 'lower',
    data: [118, 121, 125, 124, 130, 134]
  }
]

const slices: PieSlice[] = [
  { label: 'Catégorie 1', value: 600 },
  { label: 'Catégorie 2', value: 250 },
  { label: 'Catégorie 3', value: 100 },
  { label: 'Catégorie 4', value: 50 }
]

const coloredSlices: PieSlice[] = [
  { label: 'Groupe A, catégorie 1', value: 600, color: BLUE },
  { label: 'Groupe A, catégorie 2', value: 250, color: BLUE },
  { label: 'Groupe B, catégorie 3', value: 100, color: PURPLE },
  { label: 'Groupe B, catégorie 4', value: 50, color: PURPLE }
]

const delaySlices: PieSlice[] = [
  { label: 'Juridiction A', value: 290, color: BLUE },
  { label: 'Juridiction B', value: 350, color: BLUE },
  { label: 'Juridiction C', value: 210, color: BLUE }
]

const tableRows: TabularRow[] = [
  { __id: 1, categories: 'Catégorie 1', '2023': 1200, '2024': 1250.5 },
  { __id: 2, categories: 'Catégorie 2', '2023': 'nc', '2024': 830 },
  { __id: 3, categories: 'Catégorie 3', '2023': null, '2024': 410 }
]

const notes = `- Une note de développement sur un choix de représentation.
- Une autre, en markdown.`

// live contours from the sample dataset, the maps need real geometries
const REGIONS_RESOURCE = 'ff5d71ac-2ee0-440b-862e-be17efe45876'

const METRICS = [
  { id: 'valeur_a', label: 'Valeur A' },
  { id: 'valeur_b', label: 'Valeur B' }
]

const layers = ref<JurisdictionLayer[]>([])
const selectedLayer = ref<string>(COURTS[0].id)
const regions = ref<MapFeature[]>([])

const { loading: mapsLoading, error: mapsError } = useSectionLoader(
  async () => {
    const [courtLayers, regionFeatures] = await Promise.all([
      fetchCourtLayers(),
      fetchResourceGeoJson(REGIONS_RESOURCE)
    ])
    layers.value = courtLayers
    // real contours, fictitious values
    regions.value = (regionFeatures ?? []).map((feature, index) => ({
      ...feature,
      properties: {
        nom: String(feature.properties.nom ?? ''),
        nom_court: String(feature.properties.nom_court ?? ''),
        valeur_a: (index + 1) * 1000,
        valeur_b: (index % 3) * 500 + 200
      }
    }))
  }
)
</script>

<template>
  <h1 class="fr-h2">Visualisations</h1>
  <p>
    Les composants de visualisation de justice.data.gouv.fr, utilisés ou
    disponibles. Les valeurs sont fictives ; les cartes chargent de vrais
    contours depuis le jeu de données d’exemple.
  </p>

  <DesignGroup id="charts" title="Graphiques">
    <DesignSection
      id="time-series"
      title="Séries annuelles"
      component="TimeSeriesChart"
    >
      <DesignExample label="Barres groupées" narrow>
        <TimeSeriesChart
          :labels="YEARS"
          :series="groupedSeries"
          y-title="Nombre"
          accessible-label="Exemple de barres groupées"
          :height="VIZ_HEIGHT"
        />
      </DesignExample>
      <DesignExample
        label="Barres empilées avec total (valeur manquante : total incomplet)"
        narrow
      >
        <TimeSeriesChart
          :labels="YEARS"
          :series="stackedSeries"
          stacked
          stack-total
          y-title="Nombre"
          accessible-label="Exemple de barres empilées"
          :height="VIZ_HEIGHT"
        />
      </DesignExample>
      <DesignExample label="Aires empilées avec total" narrow>
        <TimeSeriesChart
          :labels="YEARS"
          :series="areaSeries"
          stacked
          stack-total
          y-title="Nombre"
          accessible-label="Exemple d’aires empilées"
          :height="VIZ_HEIGHT"
        />
      </DesignExample>
      <DesignExample label="Courbes, valeurs en mois" narrow>
        <TimeSeriesChart
          :labels="YEARS"
          :series="lineSeries"
          value-format="month"
          y-title="Durée moyenne (mois)"
          accessible-label="Exemple de courbes en mois"
          :height="VIZ_HEIGHT"
        />
      </DesignExample>
      <DesignExample label="Barres et pourcentages en panneau inférieur" narrow>
        <TimeSeriesChart
          :labels="YEARS"
          :series="panelSeries"
          y-title="Nombre"
          lower-title="Taux"
          lower-format="percent"
          accessible-label="Exemple de barres avec un panneau inférieur en pourcentages"
          :height="VIZ_HEIGHT"
        />
      </DesignExample>
    </DesignSection>

    <DesignSection
      id="horizontal-bars"
      title="Barres horizontales"
      component="HorizontalBars"
    >
      <DesignExample label="Couleurs de la palette" narrow>
        <HorizontalBars
          :slices="slices"
          accessible-label="Exemple de barres horizontales"
        />
      </DesignExample>
      <DesignExample label="Couleurs par groupe" narrow>
        <HorizontalBars
          :slices="coloredSlices"
          accessible-label="Exemple de barres horizontales colorées par groupe"
        />
      </DesignExample>
      <DesignExample label="Avec unité, sans part du total" narrow>
        <HorizontalBars
          :slices="delaySlices"
          unit="jours"
          no-share
          accessible-label="Exemple de barres horizontales en jours"
        />
      </DesignExample>
    </DesignSection>

    <DesignSection id="pie" title="Secteurs" component="PieChart">
      <DesignExample label="Non utilisé actuellement" narrow>
        <PieChart
          :slices="slices"
          :height="VIZ_HEIGHT"
          accessible-label="Exemple de graphique en secteurs"
        />
      </DesignExample>
    </DesignSection>
  </DesignGroup>

  <DesignGroup id="maps" title="Cartes géographiques">
    <DesignSection
      id="jurisdiction-map"
      title="Ressorts des juridictions"
      component="JurisdictionMap"
    >
      <DesignExample label="Contours réels, choix du type de juridiction">
        <ChartState :loading="mapsLoading" :error="mapsError">
          <JurisdictionMap v-model:selected="selectedLayer" :layers="layers" />
        </ChartState>
      </DesignExample>
    </DesignSection>

    <DesignSection
      id="choropleth-map"
      title="Carte choroplèthe"
      component="ChoroplethMap"
    >
      <DesignExample
        label="Non utilisé actuellement ; contours réels, valeurs fictives"
      >
        <ChartState :loading="mapsLoading" :error="mapsError">
          <ChoroplethMap
            :features="regions"
            :metrics="METRICS"
            accessible-label="Exemple de carte choroplèthe"
          />
        </ChartState>
      </DesignExample>
    </DesignSection>
  </DesignGroup>

  <DesignGroup id="figures" title="Chiffres et tableaux">
    <DesignSection
      id="key-figure"
      title="Chiffre clé"
      component="KeyFigureCard"
    >
      <DesignExample label="Avec année" narrow>
        <KeyFigureCard value="12 345" label="Libellé du chiffre" :year="2025" />
      </DesignExample>
      <DesignExample
        label="Avec explication, en mois (à côté d’un graphique : SourceWithFigure)"
        narrow
      >
        <KeyFigureCard
          value="8,1 mois"
          label="Libellé du délai"
          :year="2025"
          explanation="Une phrase qui précise ce que mesure le chiffre."
        />
      </DesignExample>
    </DesignSection>

    <DesignSection
      id="resource-table"
      title="Tableau par année"
      component="ResourceTable"
    >
      <DesignExample
        label="Non utilisé actuellement ; valeurs manquantes et non communiquées"
      >
        <ResourceTable
          :rows="tableRows"
          :years="[2023, 2024]"
          caption="Exemple de tableau par année"
        />
      </DesignExample>
    </DesignSection>
  </DesignGroup>

  <DesignGroup id="containers" title="Conteneurs et états">
    <DesignSection
      id="viz-card"
      title="Carte de visualisation"
      component="VizCard"
    >
      <DesignExample label="Avec titre et sources" narrow>
        <VizCard
          title="Titre de la visualisation"
          source-id="design-viz-card-sources"
          source="Texte de description de la source."
        >
          <TimeSeriesChart
            :labels="YEARS"
            :series="groupedSeries"
            y-title="Nombre"
            accessible-label="Exemple de barres groupées dans une carte"
            :height="VIZ_HEIGHT"
          />
        </VizCard>
      </DesignExample>
      <DesignExample label="Avec texte sous le graphique" narrow>
        <VizCard
          title="Titre de la visualisation"
          source-id="design-viz-card-caption"
          source="Texte de description de la source."
          caption="Texte court pour le lecteur, par exemple la définition d’un terme de la légende."
        >
          <TimeSeriesChart
            :labels="YEARS"
            :series="lineSeries"
            value-format="month"
            y-title="Durée moyenne (mois)"
            accessible-label="Exemple de courbes avec un texte sous le graphique"
            :height="VIZ_HEIGHT"
          />
        </VizCard>
      </DesignExample>
      <DesignExample label="Avec notes de développement" narrow>
        <VizCard
          title="Titre de la visualisation"
          source-id="design-viz-card-notes"
          source="Texte de description de la source."
          :notes="notes"
        >
          <TimeSeriesChart
            :labels="YEARS"
            :series="lineSeries"
            value-format="month"
            y-title="Durée moyenne (mois)"
            accessible-label="Exemple de courbes dans une carte"
            :height="VIZ_HEIGHT"
          />
        </VizCard>
      </DesignExample>
    </DesignSection>

    <DesignSection
      id="chart-state"
      title="Chargement et erreur"
      component="ChartState"
    >
      <DesignExample label="Chargement" narrow>
        <ChartState loading :error="false" />
      </DesignExample>
      <DesignExample label="Erreur" narrow>
        <ChartState :loading="false" error />
      </DesignExample>
    </DesignSection>
  </DesignGroup>
</template>
