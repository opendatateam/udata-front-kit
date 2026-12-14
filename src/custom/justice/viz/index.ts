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
const LatestBars = defineAsyncComponent(() => import('./LatestBars.vue'))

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
    component: LatestBars,
    props: {
      // one row per date and `type_mesure`; labels spell out the acronyms
      widen: {
        year: 'date',
        key: 'type_mesure',
        value: 'mesures',
        columns: {
          'SME / Sursis probatoire': 'sursis_probatoire',
          'Peine de TIG': 'tig',
          'Libération conditionnelle': 'liberation_conditionnelle',
          'Peine de DDSE': 'ddse',
          'Interdiction de séjour': 'interdiction_sejour',
          'Autres mesures': 'autres_post_sentencielles',
          'Suivi socio-judiciaire': 'suivi_socio_judiciaire',
          'Autres mesures de sûreté': 'autres_surete'
        }
      },
      bars: [
        {
          column: 'sursis_probatoire',
          label: 'Sursis avec mise à l’épreuve (SME) / sursis probatoire',
          color: BLUE
        },
        {
          column: 'tig',
          label: 'Travail d’intérêt général (TIG)',
          color: BLUE
        },
        {
          column: 'liberation_conditionnelle',
          label: 'Libération conditionnelle',
          color: BLUE
        },
        {
          column: 'ddse',
          label: 'Détention à domicile sous surveillance électronique (DDSE)',
          color: BLUE
        },
        {
          column: 'interdiction_sejour',
          label: 'Interdiction de séjour',
          color: BLUE
        },
        {
          column: 'autres_post_sentencielles',
          label: 'Autres mesures post-sentencielles',
          color: BLUE
        },
        {
          column: 'suivi_socio_judiciaire',
          label: 'Suivi socio-judiciaire',
          color: PURPLE
        },
        {
          column: 'autres_surete',
          label: 'Autres mesures de sûreté',
          color: PURPLE
        }
      ],
      legend: [
        { label: 'Mesures post-sentencielles', color: BLUE },
        { label: 'Mesures de sûreté', color: PURPLE }
      ],
      accessibleLabel:
        'Mesures suivies en milieu ouvert par les SPIP au 1er janvier {annee}, par type de mesure, en effectifs et en pourcentages'
    }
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
    props: { jurisdiction: 'des conseils de prud’hommes', lines: true }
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
      only: { column: 'affaire_type', value: 'Au fond' },
      lines: true
    }
  },
  'affaires-cour-de-cassation': {
    component: CaseFlows,
    props: {
      jurisdiction: 'de la Cour de cassation',
      bars: [
        {
          column: 'affaires_nouvelles_reinscriptions',
          label: 'Affaires nouvelles et réinscriptions'
        },
        { column: 'affaires_terminees', label: 'Affaires terminées' }
      ]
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
  // starts from blue like the other stacked charts, not the délais correctionnels colors (blue is their total there)
  'decisions-tribunaux-correctionnels': {
    component: StackedCategories,
    props: {
      keyColumn: 'mode_decision',
      valueColumn: 'decisions',
      categories: [
        { key: 'Jugements pénaux', color: BLUE },
        { key: 'CRPC', color: PURPLE },
        { key: 'Ordonnances pénales', color: TEAL }
      ],
      areas: true,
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
    component: LatestBars,
    fitContent: true,
    props: {
      // one row per year and `juridiction`, first instance to the highest court
      widen: {
        year: 'annee',
        key: 'juridiction',
        value: 'delai_moyen_jours',
        columns: {
          'Tribunaux administratifs': 'tribunaux_administratifs',
          'Cours administratives d’appel': 'cours_administratives_appel',
          'Conseil d’État': 'conseil_etat'
        }
      },
      bars: [
        {
          column: 'tribunaux_administratifs',
          label: 'Tribunaux administratifs',
          color: BLUE
        },
        {
          column: 'cours_administratives_appel',
          label: 'Cours administratives d’appel',
          color: BLUE
        },
        { column: 'conseil_etat', label: 'Conseil d’État', color: BLUE }
      ],
      unit: 'jours',
      noShare: true,
      accessibleLabel:
        'Délai moyen de jugement en {annee} par juridiction administrative, en jours'
    }
  },
  'affaires-cour-de-cassation-penal': {
    component: CaseFlows,
    props: {
      jurisdiction: 'de la Cour de cassation en matière pénale',
      bars: [
        { column: 'affaires_nouvelles', label: 'Affaires nouvelles' },
        { column: 'decisions', label: 'Décisions rendues' }
      ]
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
  },
  'delais-assistance-educative': {
    component: CaseDelays,
    props: {
      jurisdiction: 'en assistance éducative',
      columns: ['delai_moyen_mois']
    }
  },
  'affaires-assistance-educative': {
    component: CaseFlows,
    props: { jurisdiction: 'en assistance éducative', lines: true }
  },
  'mesures-assistance-educative': {
    component: StackedCategories,
    props: {
      keyColumn: 'type_mesure',
      valueColumn: 'mesures',
      categories: [
        { key: 'Investigation', color: BLUE },
        { key: 'Action éducative en milieu ouvert (AEMO)', color: PURPLE },
        { key: 'Placement', color: TEAL }
      ],
      yTitle: 'Nombre de mesures prononcées',
      subject:
        'des mesures d’assistance éducative prononcées par type de mesure'
    }
  },
  'suivis-assistance-educative': {
    component: CaseFlows,
    props: {
      jurisdiction: 'en assistance éducative au 31 décembre',
      yearColumn: 'date',
      bars: [
        { column: 'mineurs_suivis', label: 'Mineurs suivis' },
        { column: 'mesures_en_cours', label: 'Mesures en cours' }
      ],
      yTitle: 'Nombre au 31 décembre',
      lines: true
    }
  },
  'delais-parquet-mineurs': {
    component: LatestBars,
    fitContent: true,
    props: {
      // one row per year and `orientation`; the subtotal "Poursuite - Ensemble" is left out
      widen: {
        year: 'annee',
        key: 'orientation',
        value: 'delai_moyen_mois',
        columns: {
          Ensemble: 'delai_total',
          'Classement pour affaire non poursuivable': 'non_poursuivable',
          'Classement pour inopportunité des poursuites': 'inopportunite',
          'Classement après procédure alternative réussie': 'alternative',
          'Classement après composition pénale exécutée': 'composition',
          "Poursuite - Transmission à un juge d'instruction": 'instruction',
          'Poursuite - Poursuite devant une juridiction pour mineurs':
            'juridiction'
        }
      },
      bars: [
        {
          column: 'non_poursuivable',
          label: 'Classement pour affaire non poursuivable',
          color: BLUE
        },
        {
          column: 'inopportunite',
          label: 'Classement pour inopportunité des poursuites',
          color: BLUE
        },
        {
          column: 'alternative',
          label: 'Classement après procédure alternative réussie',
          color: BLUE
        },
        {
          column: 'composition',
          label: 'Classement après composition pénale exécutée',
          color: BLUE
        },
        {
          column: 'instruction',
          label: 'Transmission à un juge d’instruction',
          color: PURPLE
        },
        {
          column: 'juridiction',
          label: 'Poursuite devant une juridiction pour mineurs',
          color: PURPLE
        }
      ],
      legend: [
        { label: 'Classements', color: BLUE },
        { label: 'Poursuites', color: PURPLE }
      ],
      months: true,
      noShare: true,
      accessibleLabel:
        'Délai moyen de traitement par le parquet des mineurs mis en cause en {annee}, par orientation, en mois'
    }
  },
  'delais-jugement-mineurs': {
    component: CaseDelays,
    props: {
      jurisdiction: 'des juridictions pour mineurs',
      columns: ['delai_total', 'delai_cabinet', 'delai_tribunal_enfants'],
      // one row per year and `formation`
      widen: {
        year: 'annee',
        key: 'formation',
        value: 'delai_moyen_mois',
        columns: {
          Ensemble: 'delai_total',
          'En audience de cabinet': 'delai_cabinet',
          'Au tribunal pour enfants': 'delai_tribunal_enfants'
        }
      }
    }
  },
  'prises-en-charge-pjj': {
    component: CaseFlows,
    props: {
      jurisdiction: 'par la protection judiciaire de la jeunesse',
      only: { column: 'type_mesure', value: 'Ensemble' },
      bars: [
        { column: 'mesures_nouvelles', label: 'Mesures nouvelles' },
        {
          column: 'mineurs_nouvellement_pris_en_charge',
          label: 'Mineurs nouvellement pris en charge'
        }
      ],
      yTitle: 'Nombre'
    }
  },
  'suivis-pjj': {
    component: StackedCategories,
    props: {
      keyColumn: 'type_mesure',
      valueColumn: 'mineurs_suivis',
      yearColumn: 'date',
      // "Ensemble" left out: a minor can be under several types, the types don't add up to it
      categories: [
        { key: 'Milieu ouvert', color: BLUE },
        { key: 'Investigation', color: PURPLE },
        { key: 'Placement', color: TEAL },
        { key: "Mesure éducative d'accueil de jour", color: ORANGE }
      ],
      lines: true,
      yTitle: 'Nombre de mineurs au 31 décembre',
      subject:
        'des mineurs mis en cause suivis par la protection judiciaire de la jeunesse au 31 décembre par type de mesure'
    }
  }
}
