import { afterEach, expect, jest, test } from '@jest/globals'
import type { LatestVersion } from '../src/parts/LatestVersion/LatestVersion.ts'

const getLatestVersion = jest.fn<(name: string) => Promise<LatestVersion | undefined>>()
// Mock the worker client so the hover tests run without an extension host or registry access.
// eslint-disable-next-line jest/no-restricted-jest-methods
jest.unstable_mockModule('../src/parts/RegistryClient/RegistryClient.ts', () => ({ getLatestVersion }))
const { provideHover } = await import('../src/parts/ProvideHover/ProvideHover.ts')

const uri = 'file:///project/package.json'
const text = '{"dependencies":{"alias":"npm:@sample/real@^1.0.0","missing":"1.0.0","plain":"1.0.0"}}'

const document = { languageId: 'json', text, uri }

afterEach(() => {
  getLatestVersion.mockReset()
})

test('shows the declared alias, latest version and description as plaintext', async () => {
  getLatestVersion.mockResolvedValue({ description: 'A library', version: '2.0.0' })
  await expect(provideHover(document, text.indexOf('npm:'))).resolves.toStrictEqual({
    documentation: '@sample/real · Declared: npm:@sample/real@^1.0.0 · Latest: 2.0.0 · A library',
    documentationFormat: 'plaintext',
  })
})

test('shows an unavailable version if the registry lookup fails', async () => {
  getLatestVersion.mockResolvedValue(undefined)
  await expect(provideHover(document, text.indexOf('missing'))).resolves.toStrictEqual({
    documentation: 'missing · Declared: 1.0.0 · Latest: unavailable',
    documentationFormat: 'plaintext',
  })
})

test('omits an empty description', async () => {
  getLatestVersion.mockResolvedValue({ description: '', version: '1.1.0' })
  await expect(provideHover(document, text.indexOf('plain'))).resolves.toStrictEqual({
    documentation: 'plain · Declared: 1.0.0 · Latest: 1.1.0',
    documentationFormat: 'plaintext',
  })
})

test('does not request registry data outside a dependency', async () => {
  await expect(provideHover(document, text.indexOf('dependencies'))).resolves.toBeUndefined()
  expect(getLatestVersion).not.toHaveBeenCalled()
})
