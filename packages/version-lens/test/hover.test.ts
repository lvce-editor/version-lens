import { afterEach, expect, jest, test } from '@jest/globals'
import { provideHover } from '../src/parts/ProvideHover/ProvideHover.ts'

const uri = 'file:///project/package.json'
const text = '{"dependencies":{"alias":"npm:@sample/real@^1.0.0","missing":"1.0.0","plain":"1.0.0"}}'

const document = { languageId: 'json', text, uri }

afterEach(() => {
  jest.restoreAllMocks()
})

test('shows the declared alias, latest version and description as plaintext', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ description: 'A library', version: '2.0.0' }))
  await expect(provideHover(document, text.indexOf('npm:'))).resolves.toEqual({
    documentation: '@sample/real · Declared: npm:@sample/real@^1.0.0 · Latest: 2.0.0 · A library',
    documentationFormat: 'plaintext',
  })
})

test('shows an unavailable version if the registry lookup fails', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'))
  await expect(provideHover(document, text.indexOf('missing'))).resolves.toEqual({
    documentation: 'missing · Declared: 1.0.0 · Latest: unavailable',
    documentationFormat: 'plaintext',
  })
})

test('omits an empty description', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ description: ' ', version: '1.1.0' }))
  await expect(provideHover(document, text.indexOf('plain'))).resolves.toEqual({
    documentation: 'plain · Declared: 1.0.0 · Latest: 1.1.0',
    documentationFormat: 'plaintext',
  })
})

test('does not request registry data outside a dependency', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch')
  await expect(provideHover(document, text.indexOf('dependencies'))).resolves.toBeUndefined()
  expect(fetch).not.toHaveBeenCalled()
})
