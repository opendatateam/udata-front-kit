import { defineAsyncComponent, type Component } from 'vue'

import {
  BLUE,
  GOLD,
  ORANGE,
  PURPLE,
  TEAL
} from '@/custom/justice/utils/chartTheme'

// a shared component owns its series (label, color…) and props only pick them by column, except StackedCategories whose categories are given here
export type VizEntry = {
  component: Component
  // extra props, for components shared by several sources
  props?: Record<string, unknown>
  // takes its content's height instead of the reserved chart height (e.g. a few bars)
  fitContent?: boolean
}

const PrisonIndicators = defineAsyncComponent(
  () => import('./PrisonIndicators.vue')
)
const CaseFlows = defineAsyncComponent(() => import('./CaseFlows.vue'))
const CaseDelays = defineAsyncComponent(() => import('./CaseDelays.vue'))
const StackedCategories = defineAsyncComponent(
  () => import('./StackedCategories.vue')
)

// thématique source viz, referenced by a source's `viz` key in the justice config
export const vizComponents: Record<string, VizEntry> = {
  'condamnations-par-nature-de-peine': {
    component: defineAsyncComponent(
      () => import('./ConvictionsBySentenceType.vue')
    )
  },
  'recidivistes-et-reiterants': {
    component: defineAsyncComponent(() => import('./RecidivismRates.vue'))
  },
  'mesures-milieu-ouvert': {
    component: defineAsyncComponent(() => import('./ProbationMeasures.vue'))
  },
  'ordonnances-de-protection-par-issue': {
    component: defineAsyncComponent(
      () => import('./ProtectionOrderOutcomes.vue')
    )
  },
  'ordonnances-de-protection-demandes': {
    component: defineAsyncComponent(
      () => import('./ProtectionOrderRequests.vue')
    )
  },
  'personnes-ecrouees-par-situation': {
    component: defineAsyncComponent(() => import('./PrisonersBySituation.vue'))
  },
  // personnes détenues is left out: the personnes écrouées chart already shows it
  'indicateurs-penitentiaires': {
    component: PrisonIndicators,
    props: { indicators: ['places_operationnelles', 'densite_carcerale'] }
  },
  'etablissements-penitentiaires': {
    component: PrisonIndicators,
    props: { indicators: ['etablissements_penitenciaires'] }
  },
  'affaires-conseils-de-prudhommes': {
    component: CaseFlows,
    props: { jurisdiction: 'des conseils de prud’hommes' }
  },
  'delais-conseils-de-prudhommes': {
    component: CaseDelays,
    props: {
      jurisdiction: 'des conseils de prud’hommes',
      columns: ['delai_total', 'delai_fond', 'delai_refere']
    }
  },
  'delais-tribunaux-judiciaires': {
    component: CaseDelays,
    props: {
      jurisdiction: 'des tribunaux judiciaires et de proximité',
      columns: ['delai_total', 'delai_fond', 'delai_refere']
    }
  },
  'affaires-tribunaux-judiciaires': {
    component: CaseFlows,
    props: {
      jurisdiction: 'des tribunaux judiciaires et de proximité',
      fromYear: 2020
    }
  },
  'affaires-cours-d-appel': {
    component: CaseFlows,
    props: {
      jurisdiction: 'des cours d’appel, au fond',
      affaireType: 'Au fond'
    }
  },
  'affaires-cour-de-cassation': {
    component: CaseFlows,
    props: {
      jurisdiction: 'de la Cour de cassation',
      newCases: {
        column: 'affaires_nouvelles_reinscriptions',
        label: 'Affaires nouvelles et réinscriptions'
      }
    }
  },
  'arrets-cours-criminelles': {
    component: StackedCategories,
    props: {
      keyColumn: 'type_cours',
      valueColumn: 'arrets_prononces',
      categories: [
        { key: 'Cour d’assises', color: BLUE },
        { key: 'Cour criminelle départementale', color: PURPLE }
      ],
      yTitle: "Nombre d'arrêts prononcés",
      subject:
        'des arrêts prononcés par les cours d’assises et les cours criminelles départementales'
    }
  },
  'decisions-appel-penal': {
    component: StackedCategories,
    props: {
      keyColumn: 'formation',
      valueColumn: 'decisions',
      categories: [
        { key: 'Chambres des appels correctionnels', color: BLUE },
        { key: 'Chambres de l’instruction', color: PURPLE },
        { key: 'Chambres de l’application des peines', color: TEAL },
        { key: 'Cours d’assises d’appel', color: GOLD }
      ],
      yTitle: 'Nombre de décisions',
      subject: 'des décisions rendues en appel au pénal par formation'
    }
  },
  // modes keep the colors of the délais correctionnels chart
  'decisions-tribunaux-correctionnels': {
    component: StackedCategories,
    props: {
      keyColumn: 'mode_decision',
      valueColumn: 'decisions',
      categories: [
        { key: 'Jugements pénaux', color: PURPLE },
        { key: 'CRPC', color: TEAL },
        { key: 'Ordonnances pénales', color: ORANGE }
      ],
      yTitle: 'Nombre de décisions',
      subject: 'des décisions des tribunaux correctionnels par mode de décision'
    }
  },
  'delais-tribunaux-correctionnels': {
    component: CaseDelays,
    props: {
      jurisdiction: 'des tribunaux correctionnels',
      columns: [
        'delai_total',
        'delai_jugements_penaux',
        'delai_crpc',
        'delai_ordonnances_penales'
      ],
      // one row per year and `mode_decision`
      widen: {
        year: 'annee',
        key: 'mode_decision',
        value: 'delai_moyen_mois',
        columns: {
          Ensemble: 'delai_total',
          'Jugements pénaux': 'delai_jugements_penaux',
          CRPC: 'delai_crpc',
          'Ordonnances pénales': 'delai_ordonnances_penales'
        }
      }
    }
  },
  'delais-juridictions-administratives': {
    component: defineAsyncComponent(() => import('./AdministrativeDelays.vue')),
    fitContent: true
  },
  'affaires-cour-de-cassation-penal': {
    component: CaseFlows,
    props: {
      jurisdiction: 'de la Cour de cassation en matière pénale',
      endedCases: { column: 'decisions', label: 'Décisions rendues' }
    }
  },
  'delais-cours-d-appel': {
    component: CaseDelays,
    props: {
      jurisdiction: 'des cours d’appel',
      columns: ['delai_total', 'delai_fond', 'delai_refere', 'delai_autres'],
      // one row per year and `affaire_type`
      widen: {
        year: 'annee',
        key: 'affaire_type',
        value: 'delai_moyen_mois',
        columns: {
          Ensemble: 'delai_total',
          'Au fond': 'delai_fond',
          Référés: 'delai_refere',
          'Autres procédures': 'delai_autres'
        }
      }
    }
  }
}
