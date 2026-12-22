<script setup lang="ts">
import {
  DateRangeDetails,
  MarkdownViewer,
  TechnicalValue
} from '@datagouv/components-next'
import { toRef } from 'vue'
import type { Indicator } from '../../model/indicator'
import { useIndicatorExtras } from '../../utils/indicator'
import InformationPanelItem from './informations/InformationPanelItem.vue'
import InformationPanelSection from './informations/InformationPanelSection.vue'

const props = defineProps({
  indicator: {
    type: Object as () => Indicator,
    required: true
  }
})

const indicator = toRef(props, 'indicator')

const { sources, calcul } = useIndicatorExtras(indicator)

// free text typed by the producer: "Confidentiel" is a real value, and `javascript:` would run on click
const isWebUrl = (url: string) => /^https?:\/\//i.test(url)
</script>

<template>
  <div class="divide-y">
    <InformationPanelSection
      v-for="(source, idx) in sources"
      :key="source.url"
      :title="`Source ${idx + 1} : ${source.nom}`"
    >
      <template v-if="source.description" #description>
        <MarkdownViewer :content="source.description" />
      </template>
      <InformationPanelItem title="Distributeur" :value="source.distributeur" />
      <InformationPanelItem title="Producteur" :value="source.producteur" />
      <InformationPanelItem
        v-if="source.plage_temporelle"
        title="Plage temporelle"
      >
        <DateRangeDetails :range="source.plage_temporelle" />
      </InformationPanelItem>
      <InformationPanelItem title="URL source">
        <TechnicalValue
          :value="source.url"
          :href="isWebUrl(source.url) ? source.url : undefined"
          rel="ugc nofollow noopener"
          :description="
            isWebUrl(source.url) ? `l'URL de la source ${idx + 1}` : undefined
          "
        />
      </InformationPanelItem>
    </InformationPanelSection>
    <!-- Informations calcul -->
    <InformationPanelSection title="Informations calcul">
      <template #description
        >Nous documentons les hypothèses de traitement utilisées pour le calcul
        des indicateurs dans la section "Méthode calcul". L'équipe en charge de
        leur application est indiquée dans le champ "Responsable
        calcul".</template
      >
      <InformationPanelItem
        title="Responsable calcul"
        :is-row="true"
        :value="calcul?.responsable"
      />
      <InformationPanelItem
        title="Méthode calcul"
        :is-row="true"
        :value="calcul?.methode"
        :is-markdown="true"
      />
    </InformationPanelSection>
  </div>
</template>
