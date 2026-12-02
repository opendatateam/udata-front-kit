<script lang="ts" setup>
import Chart, { type ChartConfiguration } from 'chart.js/auto'
import { onMounted, onUnmounted, ref, watch } from 'vue'

import {
  compactFormat,
  decimalFormat,
  FONT,
  integerFormat,
  type ChartSeries
} from '@/custom/justice/utils/chartTheme'

type ValueFormat = 'integer' | 'month' | 'percent'

const props = withDefaults(
  defineProps<{
    labels: string[]
    series: ChartSeries[]
    yTitle: string
    accessibleLabel: string
    height?: number
    stacked?: boolean
    // percent: values are already percentages (21.4 → 21,4 %)
    valueFormat?: ValueFormat
    xEvery?: number
    stackTotal?: boolean
    // right axis, used by series with `axis: 'right'`
    rightTitle?: string
    rightFormat?: ValueFormat
  }>(),
  {
    height: 360,
    stacked: false,
    valueFormat: 'integer',
    xEvery: 0,
    stackTotal: false,
    rightTitle: undefined,
    rightFormat: 'integer'
  }
)

const canvas = ref<HTMLCanvasElement | null>(null)
let chart: Chart | null = null

function formatValue(value: number, format: ValueFormat): string {
  if (format === 'month') return `${decimalFormat.format(value)} mois`
  if (format === 'percent') return `${decimalFormat.format(value)} %`
  return integerFormat.format(value)
}

function formatTick(value: number, format: ValueFormat): string {
  if (format === 'month') return decimalFormat.format(value)
  if (format === 'percent') return `${integerFormat.format(value)} %`
  return compactFormat.format(value)
}

function formatOf(item: ChartSeries | undefined): ValueFormat {
  return item?.axis === 'right' ? props.rightFormat : props.valueFormat
}

function render() {
  if (!canvas.value || props.labels.length === 0 || props.series.length === 0) {
    return
  }
  const hasRightAxis = props.series.some((item) => item.axis === 'right')
  const mixed =
    props.series.some((item) => item.kind === 'line') &&
    props.series.some((item) => (item.kind ?? 'bar') === 'bar')
  chart?.destroy()
  const config: ChartConfiguration = {
    type: props.series.every((item) => item.kind === 'line') ? 'line' : 'bar',
    data: {
      labels: props.labels,
      datasets: props.series.map((item) =>
        item.kind === 'line'
          ? {
              type: 'line' as const,
              label: item.label,
              data: item.data,
              borderColor: item.color,
              backgroundColor: item.color,
              tension: 0.2,
              yAxisID: item.axis === 'right' ? 'right' : 'y',
              order: mixed ? 1 : 0
            }
          : {
              type: 'bar' as const,
              label: item.label,
              data: item.data,
              backgroundColor: item.color,
              borderWidth: 0,
              stack: props.stacked ? 'values' : undefined,
              yAxisID: item.axis === 'right' ? 'right' : 'y',
              order: mixed ? 2 : 0
            }
      )
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            font: { family: FONT },
            sort: (a, b) => (a.datasetIndex ?? 0) - (b.datasetIndex ?? 0),
            // tells which axis a right-axis series is read against
            generateLabels: (instance) =>
              Chart.defaults.plugins.legend.labels
                .generateLabels(instance)
                .map((label) =>
                  props.series[label.datasetIndex ?? -1]?.axis === 'right'
                    ? { ...label, text: `${label.text} (axe de droite)` }
                    : label
                )
          }
        },
        tooltip: {
          callbacks: {
            label: (item) => {
              if (item.raw == null)
                return `${item.dataset.label} : non renseigné`
              const format = formatOf(props.series[item.datasetIndex])
              return `${item.dataset.label} : ${formatValue(Number(item.raw), format)}`
            },
            footer: props.stackTotal
              ? (items) => {
                  if (items.some((item) => item.raw == null)) {
                    return 'Total incomplet : une série n’est pas renseignée'
                  }
                  const sum = items.reduce(
                    (total, item) => total + Number(item.raw),
                    0
                  )
                  return `Total : ${integerFormat.format(sum)}`
                }
              : undefined
          }
        }
      },
      scales: {
        x: {
          stacked: props.stacked,
          ticks: {
            autoSkip: props.xEvery === 0,
            maxRotation: 0,
            font: { family: FONT },
            callback(value) {
              const label = this.getLabelForValue(Number(value))
              if (!props.xEvery) return label
              return Number(label) % props.xEvery === 0 ? label : ''
            }
          }
        },
        y: {
          stacked: props.stacked,
          beginAtZero: true,
          title: {
            display: true,
            text: props.yTitle,
            font: { family: FONT }
          },
          ticks: {
            font: { family: FONT },
            callback: (value) => formatTick(Number(value), props.valueFormat)
          }
        },
        ...(hasRightAxis
          ? {
              right: {
                position: 'right' as const,
                beginAtZero: true,
                suggestedMax: props.rightFormat === 'percent' ? 100 : undefined,
                grid: { drawOnChartArea: false },
                title: {
                  display: Boolean(props.rightTitle),
                  text: props.rightTitle,
                  font: { family: FONT }
                },
                ticks: {
                  font: { family: FONT },
                  callback: (value: string | number) =>
                    formatTick(Number(value), props.rightFormat)
                }
              }
            }
          : {})
      }
    }
  }
  chart = new Chart(canvas.value, config)
}

watch(
  () => props.series,
  () => render(),
  { deep: true }
)

onMounted(render)

onUnmounted(() => chart?.destroy())
</script>

<template>
  <div class="chart-box" :style="{ height: `${height}px` }">
    <canvas ref="canvas" role="img" :aria-label="accessibleLabel" />
  </div>
</template>

<style scoped>
.chart-box {
  position: relative;
}
</style>
