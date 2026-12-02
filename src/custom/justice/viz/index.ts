import { defineAsyncComponent, type Component } from 'vue'

// thématique source viz, referenced by a source's `viz` key in the justice config
export const vizComponents: Record<string, Component> = {
  'condamnations-par-nature-de-peine': defineAsyncComponent(
    () => import('./ConvictionsBySentenceType.vue')
  ),
  'recidivistes-et-reiterants': defineAsyncComponent(
    () => import('./RecidivismRates.vue')
  ),
  'ordonnances-de-protection-par-issue': defineAsyncComponent(
    () => import('./ProtectionOrderOutcomes.vue')
  ),
  'ordonnances-de-protection-demandes': defineAsyncComponent(
    () => import('./ProtectionOrderRequests.vue')
  ),
  'personnes-ecrouees-par-situation': defineAsyncComponent(
    () => import('./PrisonersBySituation.vue')
  )
}
