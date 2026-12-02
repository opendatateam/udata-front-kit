import { defineAsyncComponent, type Component } from 'vue'

export type VizEntry = {
  component: Component
  // extra props, for components shared by several sources
  props?: Record<string, unknown>
}

const PrisonIndicators = defineAsyncComponent(
  () => import('./PrisonIndicators.vue')
)
const CaseFlows = defineAsyncComponent(() => import('./CaseFlows.vue'))
const CaseDelays = defineAsyncComponent(() => import('./CaseDelays.vue'))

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
      columns: [
        { column: 'delai_total', label: 'Ensemble des affaires' },
        { column: 'delai_fond', label: 'Affaires au fond' },
        // FIXME: meaning of `delai_defere` to confirm with the producer
        { column: 'delai_defere', label: 'Déféré' }
      ]
    }
  },
  'delais-tribunaux-judiciaires': {
    component: CaseDelays,
    props: {
      jurisdiction: 'des tribunaux judiciaires et de proximité',
      columns: [
        { column: 'delai_total', label: 'Ensemble des affaires' },
        { column: 'delai_fond', label: 'Affaires au fond' },
        { column: 'delai_refere', label: 'Référé' }
      ]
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
    props: { jurisdiction: 'des cours d’appel, au fond' }
  }
}
