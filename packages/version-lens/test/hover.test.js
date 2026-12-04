import { afterEach, expect, jest, test } from '@jest/globals'
const getLatestVersion = jest.fn()
jest.unstable_mockModule('../src/registryClient.ts', () => ({ getLatestVersion }))
const { provideHover } = await import('../src/hover.ts')

const uri = 'file:///project/package.json'
const text = '{"dependencies":{"alias":"npm:@sample/real@^1.0.0","missing":"1.0.0","plain":"1.0.0"}}'

afterEach(() => {
  getLatestVersion.mockReset()
})

test('shows the declared alias, latest version and description as plaintext', async () => {
  getLatestVersion.mockResolvedValue({ version: '2.0.0', description: 'A library' })
  await expect(provideHover({ uri, text }, text.indexOf('npm:'))).resolves.toEqual({
    documentation: '@sample/real · Declared: npm:@sample/real@^1.0.0 · Latest: 2.0.0 · A library',
    documentationFormat: 'plaintext',
  })
})

test('shows an unavailable version if the registry lookup fails', async () => {
  getLatestVersion.mockResolvedValue(undefined)
  await expect(provideHover({ uri, text }, text.indexOf('missing'))).resolves.toEqual({
    documentation: 'missing · Declared: 1.0.0 · Latest: unavailable',
    documentationFormat: 'plaintext',
  })
})

test('omits an empty description', async () => {
  getLatestVersion.mockResolvedValue({ version: '1.1.0', description: '' })
  await expect(provideHover({ uri, text }, text.indexOf('plain'))).resolves.toEqual({
    documentation: 'plain · Declared: 1.0.0 · Latest: 1.1.0',
    documentationFormat: 'plaintext',
  })
})

test('does not request registry data outside a dependency', async () => {
  await expect(provideHover({ uri, text }, text.indexOf('dependencies'))).resolves.toBeUndefined()
  expect(getLatestVersion).not.toHaveBeenCalled()
})
