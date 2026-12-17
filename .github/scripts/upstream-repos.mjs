// Usage: HOSTED_GIT_INFO_PATH=<hosted-git-info dir> node upstream-repos.mjs <package.json> — prints the sorted, unique GitHub `owner/repo` of each direct dependency, as declared in the npm registry
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const hostedGitInfo = createRequire(import.meta.url)(
  process.env.HOSTED_GIT_INFO_PATH
)

// Packages whose registry entry lacks a GitHub repository
const OVERRIDES = {
  'eslint-config-prettier': 'prettier/eslint-config-prettier'
}

const manifest = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const names = Object.keys({
  ...manifest.dependencies,
  ...manifest.devDependencies,
  ...manifest.optionalDependencies
})

const repos = new Set()
// Sequential on purpose: the registry rate-limits bursts
for (const name of names) {
  if (OVERRIDES[name]) {
    repos.add(OVERRIDES[name])
    continue
  }
  const response = await fetch(`https://registry.npmjs.org/${name}/latest`)
  if (!response.ok) {
    throw new Error(`${name}: registry answered ${response.status}`)
  }
  const { repository } = await response.json()
  const url = typeof repository === 'string' ? repository : repository?.url
  const info = url ? hostedGitInfo.fromUrl(url) : undefined
  if (info?.type !== 'github') {
    console.error(
      `::warning::${name} has no GitHub repository in the npm registry (${url ?? 'none'}), add it to OVERRIDES in upstream-repos.mjs`
    )
    continue
  }
  repos.add(`${info.user}/${info.project}`)
}

console.log(
  [...repos]
    .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
    .join('\n')
)
