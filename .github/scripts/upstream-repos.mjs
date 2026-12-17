// Usage: node upstream-repos.mjs <package.json> — prints the sorted, unique GitHub `owner/repo` of each direct dependency, as declared in the npm registry
import { readFileSync } from 'node:fs'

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

// Matches https/git+https/git+ssh/git@ URLs (optionally followed by a path like `/tree/main/...`) and the `github:owner/repo` shorthand
const GITHUB_REPO =
  /^(?:github:|(?:git\+)?(?:https?|ssh|git):\/\/(?:[^@/]+@)?github\.com\/|git@github\.com:)([^/]+)\/([^/#]+?)(?:\.git)?(?:[/#].*)?$/

const resolve = async (name) => {
  if (OVERRIDES[name]) return OVERRIDES[name]
  const response = await fetch(`https://registry.npmjs.org/${name}/latest`)
  if (!response.ok) {
    throw new Error(`${name}: registry answered ${response.status}`)
  }
  const { repository } = await response.json()
  const url = typeof repository === 'string' ? repository : repository?.url
  // Bare `owner/repo` is npm's shorthand for GitHub
  const match = /^[^/:]+\/[^/:]+$/.test(url ?? '')
    ? [null, ...url.split('/')]
    : GITHUB_REPO.exec(url ?? '')
  if (!match) {
    console.error(
      `::warning::${name} has no GitHub repository in the npm registry (${url ?? 'none'}), add it to OVERRIDES in upstream-repos.mjs`
    )
    return null
  }
  return `${match[1]}/${match[2]}`
}

const repos = await Promise.all(names.map(resolve))
console.log(
  [...new Set(repos.filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
    .join('\n')
)
