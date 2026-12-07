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

// <site>/env/<env>.yaml for every env override file
const envFiles = globSync('*/env/*.yaml', { cwd: CONFIGS_DIR }).sort()

describe.each(envFiles)('%s', (envFile) => {
  const [site, , file] = envFile.split('/')

  it('is named after a deploy env', () => {
    expect(DEPLOY_ENVS.map((env) => `${env}.yaml`)).toContain(file)
  })

  it('only overrides keys from config.yaml', () => {
    const base = readYaml(`${CONFIGS_DIR}${site}/config.yaml`)
    const override = readYaml(`${CONFIGS_DIR}${envFile}`)
    expect(unknownKeys(base, override)).toEqual([])
  })
})
