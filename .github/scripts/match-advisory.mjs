// Usage: SEMVER_PATH=<node-semver dir> node match-advisory.mjs <pnpm ls --lockfile-only --depth Infinity --json output> < advisory.json — prints a markdown row per installed version the advisory affects
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const semver = createRequire(import.meta.url)(process.env.SEMVER_PATH)

const projects = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const advisory = JSON.parse(readFileSync(0, 'utf8'))

const installed = new Map()
const collect = (node) => {
  for (const field of [
    'dependencies',
    'devDependencies',
    'optionalDependencies'
  ]) {
    for (const [key, dependency] of Object.entries(node[field] ?? {})) {
      // Aliased packages are keyed by alias, `from` holds the published name
      const name = dependency.from ?? key
      if (!installed.has(name)) installed.set(name, new Set())
      installed.get(name).add(dependency.version)
      collect(dependency)
    }
  }
}
projects.forEach(collect)

for (const vulnerability of advisory.vulnerabilities ?? []) {
  if (vulnerability.package?.ecosystem !== 'npm') continue
  // GitHub separates range bounds with commas, node-semver with spaces
  const range = (vulnerability.vulnerable_version_range ?? '').replace(
    /,/g,
    ' '
  )
  // Free-text (e.g. `before 1.23`), empty (semver reads '' as `*`) or unsatisfiable ranges (e.g. `>= 10, < 15, >= 16, < 16.3` meant as two ranges) can't be evaluated, so report them for manual checking
  const parsable =
    range.trim() !== '' &&
    semver.validRange(range) !== null &&
    semver.minVersion(range) !== null
  for (const version of installed.get(vulnerability.package.name) ?? []) {
    if (
      !parsable ||
      semver.satisfies(version, range, { includePrerelease: true })
    ) {
      const patched = vulnerability.patched_versions || 'none'
      const note = parsable ? '' : ' (unparsed range, check manually)'
      console.log(
        `| ${vulnerability.package.name} | ${version} | \`${vulnerability.vulnerable_version_range || 'not given'}\`${note} | \`${patched}\` |`
      )
    }
  }
}
