// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, describe, expect, it } from 'vitest'

import { applyMergePatch, readYaml } from '../site-config'

// RFC 7396 behaviours the env overrides rely on
describe('applyMergePatch', () => {
  it('merges objects key by key', () => {
    expect(applyMergePatch({ a: { b: 1, c: 2 } }, { a: { c: 3 } })).toEqual({
      a: { b: 1, c: 3 }
    })
  })

  it('replaces arrays and scalars', () => {
    expect(applyMergePatch({ a: [1, 2], b: 'x' }, { a: [3], b: 'y' })).toEqual({
      a: [3],
      b: 'y'
    })
  })

  it('removes a key set to null', () => {
    expect(applyMergePatch({ a: { b: 1 }, c: 1 }, { a: null })).toEqual({
      c: 1
    })
  })

  it('adds new keys', () => {
    expect(applyMergePatch({ a: 1 }, { b: { c: 2 } })).toEqual({
      a: 1,
      b: { c: 2 }
    })
  })

  it('does not mutate base', () => {
    const base = { a: { b: 1 } }
    applyMergePatch(base, { a: { b: 2 } })
    expect(base).toEqual({ a: { b: 1 } })
  })
})

describe('readYaml', () => {
  const dir = mkdtempSync(join(tmpdir(), 'site-config-'))
  afterAll(() => rmSync(dir, { recursive: true }))

  const yamlFile = (content: string) => {
    const path = join(dir, `${crypto.randomUUID()}.yaml`)
    writeFileSync(path, content)
    return path
  }

  it('reads a mapping', () => {
    expect(readYaml(yamlFile('a:\n  b: 1\n'))).toEqual({ a: { b: 1 } })
  })

  it('reads an empty file as an empty mapping', () => {
    expect(readYaml(yamlFile(''))).toEqual({})
  })

  it.each(['42', 'test', '- a\n- b'])(
    'rejects non-mapping content: %j',
    (content) => {
      expect(() => readYaml(yamlFile(content))).toThrow(
        'expected a YAML mapping'
      )
    }
  )
})
