import config from '@/config'

// any row read by column, from the API or rebuilt client-side
export type Row = Record<string, string | number | null>

export type TabularRow = {
  __id: number
  categories: string
} & Row

type TabularResponse = {
  data: TabularRow[]
  links?: { next?: string | null }
}

const pending = new Map<string, Promise<TabularRow[]>>()

// follows `links.next` until the last page; 200 is api-tabular's max page size, the sort keeps pages stable
async function fetchAllRows(
  resourceId: string,
  query: string
): Promise<TabularRow[]> {
  const rows: TabularRow[] = []
  let url: string | null | undefined =
    `${config.datagouvfr.tabular_api_url}/api/resources/${resourceId}/data/?page_size=200&__id__sort=asc${query}`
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

// rows from a first year on, filtered by the API on an `annee` (2025) or `date` (2025-01-01) column
export type YearFilter = { column: 'annee' | 'date'; from: number }

function yearQuery(filter?: YearFilter): string {
  if (!filter) return ''
  const from = filter.column === 'date' ? `${filter.from}-01-01` : filter.from
  return `&${filter.column}__greater=${from}`
}

// shares one request between charts reading the same resource and filter
export function fetchResourceRows(
  resourceId: string,
  filter?: YearFilter
): Promise<TabularRow[]> {
  const query = yearQuery(filter)
  const cacheKey = `${resourceId}${query}`
  let promise = pending.get(cacheKey)
  if (!promise) {
    promise = fetchAllRows(resourceId, query).catch((err: unknown) => {
      pending.delete(cacheKey)
      throw err
    })
    pending.set(cacheKey, promise)
  }
  return promise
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

// apostrophes and non-breaking spaces vary between source files
export function normalizeLabel(value: string): string {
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
function yearOf(row: Row, column: string): number {
  return Number(String(row[column]).slice(0, 4))
}

// distinct years found in a column, ascending
export function yearsOf(rows: Row[], column: string): number[] {
  return [...new Set(rows.map((row) => yearOf(row, column)))]
    .filter((year) => Number.isFinite(year))
    .sort((a, b) => a - b)
}

// long-format rows → value per key and year; rows sharing a key and year are added up, empty cells stay null; keys are normalized, look them up with normalizeLabel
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
    const rawKey = key(row)
    if (rawKey === undefined) continue
    const rowKey = normalizeLabel(rawKey)
    const perYear = byKey.get(rowKey) ?? new Map<number, number | null>()
    const rowYear = yearOf(row, year)
    const previous = perYear.get(rowYear) ?? null
    const current = asNumber(row[value])
    perYear.set(rowYear, previous == null ? current : previous + (current ?? 0))
    byKey.set(rowKey, perYear)
  }
  return byKey
}

// `columns` maps a `key` value to its column in the widened rows
export type WidenSpec = {
  year: string
  key: string
  value: string
  columns: Record<string, string>
}

// long-format rows → one row per year, one column per mapped key; unmapped keys are skipped
export function widenRows(
  rows: TabularRow[],
  { year, key, value, columns }: WidenSpec
): Row[] {
  const byKey = valuesByKeyAndYear(rows, {
    year,
    value,
    key: (row) => String(row[key])
  })
  return yearsOf(rows, year).map((rowYear) => {
    const row: Row = { [year]: rowYear }
    for (const [label, column] of Object.entries(columns)) {
      row[column] = byKey.get(normalizeLabel(label))?.get(rowYear) ?? null
    }
    return row
  })
}
