<script setup lang="ts">
import {
  AppLink,
  DateRangeDetails,
  ExtraAccordion,
  FormattedDate,
  MetadataEmptyValue,
  Tag,
  TechnicalValue
} from '@datagouv/components-next'
import { computed, toRef } from 'vue'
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
const spatialCoverage = computed(() =>
  (indicator.value.spatial?.zones || []).map((sz) => sz.name).join(', ')
)
const { unite, mailles } = useIndicatorExtras(indicator)
</script>

<template>
  <div class="divide-y">
    <!-- Couverture -->
    <InformationPanelSection title="Couverture">
      <InformationPanelItem
        title="Couverture géographique"
        :value="spatialCoverage"
      />
      <InformationPanelItem title="Couverture temporelle">
        <DateRangeDetails
          v-if="indicator.temporal_coverage"
          :range="indicator.temporal_coverage"
        />
        <MetadataEmptyValue v-else />
      </InformationPanelItem>
    </InformationPanelSection>

    <!-- Détails techniques: identifier, then license, then the rest (order of @datagouv/components-next) -->
    <InformationPanelSection title="Détails techniques">
      <InformationPanelItem title="Identifiant">
        <TechnicalValue :value="indicator.id" description="l'identifiant" />
      </InformationPanelItem>
      <InformationPanelItem title="Licence">
        <!-- TODO: use LicenseValue from @datagouv/components-next once released (> 1.6.0, datagouv/cdata#1406) -->
        <AppLink
          v-if="indicator.license?.url"
          :to="indicator.license.url"
          class="metadata-link"
        >
          {{ indicator.license.title }}
        </AppLink>
        <template v-else-if="indicator.license">
          {{ indicator.license.title }}
        </template>
        <MetadataEmptyValue v-else />
      </InformationPanelItem>
      <InformationPanelItem title="Unité" :value="unite" />
      <InformationPanelItem title="Mailles" :value="mailles.join(', ')" />
      <InformationPanelItem title="Date de création">
        <FormattedDate :date="indicator.created_at" />
      </InformationPanelItem>
      <InformationPanelItem title="Dernière mise à jour">
        <FormattedDate :date="indicator.last_update" />
      </InformationPanelItem>
      <InformationPanelItem
        title="Fréquence de mise à jour"
        :value="indicator.frequency?.label"
      />
      <InformationPanelItem
        title="Prochaine mise à jour attendue"
        :value="
          indicator.extras[
            'ecospheres-indicateurs'
          ].next_expected_update_quarter?.replace('Q', 'T')
        "
      />
      <InformationPanelItem title="Mots-clés" is-row>
        <div v-if="indicator.tags?.length" class="flex flex-wrap gap-2">
          <Tag v-for="tag in indicator.tags" :key="tag">
            {{ tag }}
          </Tag>
        </div>
        <MetadataEmptyValue v-else />
      </InformationPanelItem>
    </InformationPanelSection>

    <!-- Extras: the accordion hides itself without extras -->
    <ExtraAccordion
      class="py-4"
      button-text="Voir les extras"
      title-text="Extras"
      :extra="indicator.extras"
      title-level="h3"
    />
  </div>
</template>
