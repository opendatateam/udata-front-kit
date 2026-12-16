// Usage: SEMVER_PATH=<node-semver dir> node match-advisory.mjs <pnpm-lock.yaml> < advisory.json — prints a markdown row per installed version the advisory affects
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const semver = createRequire(import.meta.url)(process.env.SEMVER_PATH)

const lockfile = readFileSync(process.argv[2], 'utf8')
const advisory = JSON.parse(readFileSync(0, 'utf8'))

// Entries of the lockfile's `packages:` section look like `  name@version:` or `  '@scope/name@version':`
const packagesSection =
  lockfile.split(/^packages:$/m)[1]?.split(/^\S/m)[0] ?? ''
const installed = new Map()
for (const [, key] of packagesSection.matchAll(/^ {2}'?([^\s']+?)'?:$/gm)) {
  const at = key.lastIndexOf('@')
  const name = key.slice(0, at)
  installed.set(name, [...(installed.get(name) ?? []), key.slice(at + 1)])
}

for (const vulnerability of advisory.vulnerabilities ?? []) {
  if (vulnerability.package?.ecosystem !== 'npm') continue
  // GitHub separates range bounds with commas, node-semver with spaces
  const range = (vulnerability.vulnerable_version_range ?? '').replace(
    /,/g,
    ' '
  )
  for (const version of installed.get(vulnerability.package.name) ?? []) {
    if (semver.satisfies(version, range, { includePrerelease: true })) {
      const patched = vulnerability.patched_versions || 'none'
      console.log(
        `| ${vulnerability.package.name} | ${version} | \`${vulnerability.vulnerable_version_range}\` | \`${patched}\` |`
      )
    }
  }
}
