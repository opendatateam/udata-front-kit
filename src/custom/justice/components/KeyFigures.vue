<script lang="ts" setup>
import JusticeSection from '@/custom/justice/components/JusticeSection.vue'
import KeyFigureCard from '@/custom/justice/components/KeyFigureCard.vue'

// TODO: static until the chiffres clés data is published
const FIGURES = [
  {
    id: 'budget',
    value: '12,4 Md€',
    label: 'Consacrés à la justice'
  },
  {
    id: 'agents',
    value: '93 739',
    label: 'Agents au service de la justice'
  },
  {
    id: 'decisions-civiles',
    value: '1,9 million',
    label: 'Décisions civiles et commerciales'
  },
  {
    id: 'condamnations',
    value: '556 000',
    label: 'Condamnations prononcées'
  }
]

const YEAR = 2025

const SOURCE_URL =
  'https://www.justice.gouv.fr/documentation/etudes-et-statistiques/chiffres-cles-justice-2026'
</script>

<template>
  <JusticeSection title="L’essentiel de la justice">
    <div class="fr-grid-row fr-grid-row--gutters">
      <div
        v-for="figure in FIGURES"
        :key="figure.id"
        class="fr-col-12 fr-col-md-6 fr-col-lg-3"
      >
        <KeyFigureCard
          :value="figure.value"
          :label="figure.label"
          :year="YEAR"
        />
      </div>
    </div>
    <p class="fr-text--sm fr-mt-2w fr-mb-0">
      Source :
      <a
        :href="SOURCE_URL"
        target="_blank"
        rel="noopener"
        title="Les chiffres clés de la Justice, édition 2026 - nouvelle fenêtre"
      >
        Les chiffres clés de la Justice, édition 2026
      </a>
      (SSER). Budget en crédits de paiement, pensions comprises ; agents en
      équivalent temps plein travaillé ; condamnations pour crime, délit et
      contravention de 5e classe.
    </p>
  </JusticeSection>
</template>
