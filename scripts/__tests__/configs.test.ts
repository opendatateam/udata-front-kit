// @vitest-environment node
import { globSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import {
  CONFIGS_DIR,
  DEPLOY_ENVS,
  isObject,
  readYaml,
  type Yaml
} from '../site-config'

// keys an override may add: a top-level sentry block, and any universe_query (API params)
const mayBeNew = (path: string[]) =>
  path.join('.') === 'sentry' || path.includes('universe_query')

// override keys missing from base, i.e. typos, renamed or stale keys
function unknownKeys(
  base: Yaml,
  override: Yaml,
  path: string[] = []
): string[] {
  return Object.entries(override).flatMap(([key, value]) => {
    const keyPath = [...path, key]
    if (mayBeNew(keyPath)) return []
    if (!(key in base)) return [keyPath.join('.')]
    const baseValue = base[key]
    return isObject(baseValue) && isObject(value)
      ? unknownKeys(baseValue, value, keyPath)
      : []
  })
}

const kindOf = (value: unknown) =>
  Array.isArray(value) ? 'array' : isObject(value) ? 'object' : 'scalar'

// override values whose kind differs from base; null is skipped on both sides (base placeholder, override deletion)
function kindMismatches(
  base: Yaml,
  override: Yaml,
  path: string[] = []
): string[] {
  return Object.entries(override).flatMap(([key, value]) => {
    const baseValue = base[key]
    if (baseValue == null || value === null) return []
    const keyPath = [...path, key]
    if (isObject(baseValue) && isObject(value))
      return kindMismatches(baseValue, value, keyPath)
    const [expected, actual] = [kindOf(baseValue), kindOf(value)]
    return expected === actual
      ? []
      : [`${keyPath.join('.')}: ${expected} → ${actual}`]
  })
}

// <site>/env/<env>.yaml for every env override file
const envFiles = globSync('*/env/*.yaml', { cwd: CONFIGS_DIR }).sort()

describe.each(envFiles)('%s', (envFile) => {
  const [site, , file] = envFile.split('/')

  it('is named after a deploy env', () => {
    expect(
      DEPLOY_ENVS.map((env) => `${env}.yaml`),
      `env files must be named after a deploy env (${DEPLOY_ENVS.join(', ')})`
    ).toContain(file)
  })

  it('only overrides keys from config.yaml', () => {
    const base = readYaml(`${CONFIGS_DIR}${site}/config.yaml`)
    const override = readYaml(`${CONFIGS_DIR}${envFile}`)
    expect(
      unknownKeys(base, override),
      `keys missing from ${site}/config.yaml (typo, renamed or removed key?)`
    ).toEqual([])
  })

  it('keeps value kinds from config.yaml', () => {
    const base = readYaml(`${CONFIGS_DIR}${site}/config.yaml`)
    const override = readYaml(`${CONFIGS_DIR}${envFile}`)
    expect(
      kindMismatches(base, override),
      `values must keep the kind (object/array/scalar) they have in ${site}/config.yaml`
    ).toEqual([])
  })

  it('does not carry the oauth client of config.yaml to another instance', () => {
    const base = readYaml(`${CONFIGS_DIR}${site}/config.yaml`).datagouvfr
    const override = readYaml(`${CONFIGS_DIR}${envFile}`).datagouvfr
    const carriesClient =
      isObject(base) &&
      base.oauth_client_id != null &&
      isObject(override) &&
      'base_url' in override &&
      !('oauth_client_id' in override)
    expect(
      carriesClient,
      `datagouvfr.oauth_client_id from ${site}/config.yaml only exists on its base_url: override it (or set it to null) along with base_url`
    ).toBe(false)
  })
})
