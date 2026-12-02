import config from '@/config'

export type TabularRow = {
  __id: number
  categories: string
} & Record<string, string | number | null>

type TabularResponse = {
  data: TabularRow[]
  links?: { next?: string | null }
}

// follows `links.next` until the last page; 50 is api-tabular's default max page size
export async function fetchResourceRows(
  resourceId: string
): Promise<TabularRow[]> {
  const rows: TabularRow[] = []
  let url: string | null | undefined =
    `${config.datagouvfr.tabular_api_url}/api/resources/${resourceId}/data/?page_size=50`
  while (url) {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Tabular API ${response.status}`)
    }
    const body = (await response.json()) as TabularResponse
    rows.push(...body.data)
    url = body.links?.next
  }
  return rows
}

export function yearColumns(rows: TabularRow[]): number[] {
  const years = new Set<number>()
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (/^\d{4}$/.test(key)) years.add(Number(key))
    }
  }
  return [...years].sort((a, b) => a - b)
}

export function latestYear(rows: TabularRow[]): number | null {
  const years = yearColumns(rows)
  return years.length ? years[years.length - 1] : null
}

function normalizeLabel(value: string): string {
  return value
    .replace(/\u00a0/g, ' ')
    .replace(/[’']/g, "'")
    .trim()
}

export function findRow(
  rows: TabularRow[],
  category: string
): TabularRow | undefined {
  const target = normalizeLabel(category)
  return rows.find((row) => normalizeLabel(row.categories) === target)
}

export function asNumber(
  raw: string | number | null | undefined
): number | null {
  if (raw == null || raw === '' || raw === 'nc') return null
  const parsed = Number(String(raw).replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : null
}

export function cellNumber(
  row: TabularRow | undefined,
  year: number
): number | null {
  if (!row) return null
  return asNumber(row[String(year)])
}

// year of a row, from an `annee` (2025) or `date` (2025-01-01) column
function yearOf(row: TabularRow, column: string): number {
  return Number(String(row[column]).slice(0, 4))
}

// distinct years found in a column, ascending, optionally from a first year
export function yearsOf(
  rows: TabularRow[],
  column: string,
  from?: number
): number[] {
  return [...new Set(rows.map((row) => yearOf(row, column)))]
    .filter((year) => Number.isFinite(year) && (from == null || year >= from))
    .sort((a, b) => a - b)
}

// long-format rows → value per key and year; rows sharing a key and year are added up, empty cells stay null
export function valuesByKeyAndYear(
  rows: TabularRow[],
  {
    year,
    value,
    key
  }: {
    year: string
    value: string
    key: (row: TabularRow) => string | undefined
  }
): Map<string, Map<number, number | null>> {
  const byKey = new Map<string, Map<number, number | null>>()
  for (const row of rows) {
    const rowKey = key(row)
    if (rowKey === undefined) continue
    const perYear = byKey.get(rowKey) ?? new Map<number, number | null>()
    const rowYear = yearOf(row, year)
    const previous = perYear.get(rowYear) ?? null
    const current = asNumber(row[value])
    perYear.set(rowYear, previous == null ? current : previous + (current ?? 0))
    byKey.set(rowKey, perYear)
  }
  return byKey
}
