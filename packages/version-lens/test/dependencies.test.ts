import { expect, test } from '@jest/globals'
import { getDependencies } from '../src/parts/GetDependencies/GetDependencies.ts'
import { getDependencyAtOffset } from '../src/parts/GetDependencyAtOffset/GetDependencyAtOffset.ts'

const uri = 'file:///project/package.json'
const text = `{
  "name": "project",
  "dependencies": {
    "library": "^1.0.0",
    "example": "npm:@sample/real@next",
    "local": "file:../local",
    "workspace-package": "workspace:*",
    "github": "owner/repository",
  },
  "devDependencies": { "@sample/other": "~2.0.0" },
  "other": { "dependencies": { "nested": "1.0.0" } }
}`

test('finds registry dependencies by key or version offset', () => {
  for (const token of ['library', '^1.0.0']) {
    expect(getDependencyAtOffset(uri, text, text.indexOf(token))?.registryName).toBe('library')
  }
  expect(getDependencyAtOffset(uri, text, text.indexOf('npm:'))?.registryName).toBe('@sample/real')
  expect(getDependencies(uri, text).map(({ range, registryName }) => [registryName, range])).toStrictEqual([
    ['library', '^1.0.0'],
    ['@sample/real', 'next'],
    ['@sample/other', '~2.0.0'],
  ])
})

test('ignores other files, non-registry entries and unrelated package properties', () => {
  expect(getDependencies('file:///project/settings.json', text)).toStrictEqual([])
  for (const token of ['project', 'file:..', 'workspace:', 'owner/', 'nested']) {
    expect(getDependencyAtOffset(uri, text, text.indexOf(token))).toBeUndefined()
  }
})

test('accepts JSONC with optional and peer dependencies, tags and unversioned aliases', () => {
  const manifest = `{
    // Keep valid entries even when others cannot be queried.
    "optionalDependencies": {
      "library": "next",
      "alias": "npm:@sample/real",
      "invalid-name/": "1.0.0",
      "invalid-target": "npm:owner/repository",
      "invalid-range": "npm:library@file:../local",
      "not-string": 1,
    },
    "peerDependencies": { "peer": ">=1.0.0" },
    "devDependencies": [],
  }`

  expect(getDependencies('package.json', manifest)).toMatchObject([
    { alias: false, range: 'next', registryName: 'library' },
    { alias: true, range: '*', registryName: '@sample/real' },
    { alias: false, range: '>=1.0.0', registryName: 'peer' },
  ])
})

test.each(['', '[]', '{}', '{"dependencies": {}}'])('finds no dependencies in %j', (manifest) => {
  expect(getDependencies(uri, manifest)).toStrictEqual([])
})

test('includes the closing quote of a specifier but excludes the next offset', () => {
  const manifest = '{"dependencies":{"library":"1.0.0"}}'
  const valueEnd = manifest.indexOf('1.0.0') + '1.0.0'.length
  expect(getDependencyAtOffset(uri, manifest, valueEnd)?.registryName).toBe('library')
  expect(getDependencyAtOffset(uri, manifest, valueEnd + 1)).toBeUndefined()
})
