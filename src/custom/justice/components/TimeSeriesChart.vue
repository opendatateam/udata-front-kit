<script lang="ts" setup>
import Chart, { type ChartConfiguration } from 'chart.js/auto'
import { onMounted, onUnmounted, ref, watch } from 'vue'

import {
  compactFormat,
  decimalFormat,
  FONT,
  formatMonths,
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
    // lower panel, used by series with `panel: 'lower'`
    lowerTitle?: string
    lowerFormat?: ValueFormat
  }>(),
  {
    height: 360,
    stacked: false,
    valueFormat: 'integer',
    xEvery: 0,
    stackTotal: false,
    lowerTitle: undefined,
    lowerFormat: 'integer'
  }
)

const canvas = ref<HTMLCanvasElement | null>(null)
let chart: Chart | null = null

function formatValue(value: number, format: ValueFormat): string {
  if (format === 'month') return formatMonths(value)
  if (format === 'percent') return `${decimalFormat.format(value)} %`
  return integerFormat.format(value)
}

function formatTick(value: number, format: ValueFormat): string {
  if (format === 'month') return decimalFormat.format(value)
  if (format === 'percent') return `${integerFormat.format(value)} %`
  return compactFormat.format(value)
}

function formatOf(item: ChartSeries | undefined): ValueFormat {
  return item?.panel === 'lower' ? props.lowerFormat : props.valueFormat
}

function render() {
  if (!canvas.value || props.labels.length === 0 || props.series.length === 0) {
    return
  }
  const hasLowerPanel = props.series.some((item) => item.panel === 'lower')
  // areas draw their own shape: yearly vertical gridlines only clutter them
  const allAreas = props.series.every((item) => item.kind === 'area')
  const mixed =
    props.series.some((item) => item.kind === 'line') &&
    props.series.some((item) => (item.kind ?? 'bar') === 'bar')
  chart?.destroy()
  const config: ChartConfiguration = {
    type: props.series.every((item) => item.kind && item.kind !== 'bar')
      ? 'line'
      : 'bar',
    data: {
      labels: props.labels,
      datasets: props.series.map((item) =>
        item.kind === 'area'
          ? {
              type: 'line' as const,
              label: item.label,
              data: item.data,
              borderColor: item.color,
              backgroundColor: item.color,
              fill: 'stack',
              // no smoothing: curves would overlap the stacked areas
              tension: 0,
              pointRadius: 0,
              pointHoverRadius: 4,
              stack: props.stacked ? 'values' : undefined,
              yAxisID: 'y'
            }
          : item.kind === 'line'
            ? {
                type: 'line' as const,
                label: item.label,
                data: item.data,
                borderColor: item.color,
                backgroundColor: item.color,
                tension: 0.2,
                yAxisID: item.panel === 'lower' ? 'lower' : 'y',
                order: mixed ? 1 : 0
              }
            : {
                type: 'bar' as const,
                label: item.label,
                data: item.data,
                backgroundColor: item.color,
                borderWidth: 0,
                stack: props.stacked ? 'values' : undefined,
                yAxisID: item.panel === 'lower' ? 'lower' : 'y',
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
            sort: (a, b) => (a.datasetIndex ?? 0) - (b.datasetIndex ?? 0)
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
          grid: { display: !allAreas },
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
          // with a lower panel, both y-axes share the plot height (Chart.js stacked scales), main on top
          ...(hasLowerPanel
            ? { stack: 'panels', stackWeight: 2, weight: 1 }
            : {}),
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
        ...(hasLowerPanel
          ? {
              lower: {
                position: 'left' as const,
                stack: 'panels',
                stackWeight: 1,
                weight: 0,
                // pads half a tick at both ends, keeping labels off the panel edges
                offset: true,
                title: {
                  display: Boolean(props.lowerTitle),
                  text: props.lowerTitle,
                  font: { family: FONT }
                },
                ticks: {
                  maxTicksLimit: 4,
                  font: { family: FONT },
                  callback: (value: string | number) =>
                    formatTick(Number(value), props.lowerFormat)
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
