import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { getLatestVersion } from '../src/parts/GetLatestVersion/GetLatestVersion.ts'

beforeEach(() => {
  jest.spyOn(Date, 'now').mockReturnValue(0)
})

afterEach(() => {
  jest.restoreAllMocks()
})

test('encodes scoped names and shares pending and cached requests until the success TTL', async () => {
  const fetch = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ version: 'v2.0.0', description: `  ${'a'.repeat(1000)}  ` }))
    .mockResolvedValueOnce(Response.json({ version: '3.0.0' }))

  const first = getLatestVersion('@sample/cached')
  expect(getLatestVersion('@sample/cached')).toBe(first)
  await expect(first).resolves.toEqual({ version: '2.0.0', description: 'a'.repeat(998) })
  expect(fetch).toHaveBeenCalledWith(
    'https://registry.npmjs.org/%40sample%2Fcached/latest',
    expect.objectContaining({ credentials: 'omit', redirect: 'error', signal: expect.any(AbortSignal) }),
  )

  Date.now.mockReturnValue(299_999)
  expect(getLatestVersion('@sample/cached')).toBe(first)
  expect(fetch).toHaveBeenCalledTimes(1)
  Date.now.mockReturnValue(300_000)
  await expect(getLatestVersion('@sample/cached')).resolves.toEqual({ version: '3.0.0', description: '' })
  expect(fetch).toHaveBeenCalledTimes(2)
})

test('caches a failed lookup briefly before retrying', async () => {
  const fetch = jest
    .spyOn(globalThis, 'fetch')
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(Response.json({ version: '2.0.0', description: 123 }))

  await expect(getLatestVersion('offline')).resolves.toBeUndefined()
  Date.now.mockReturnValue(14_999)
  await expect(getLatestVersion('offline')).resolves.toBeUndefined()
  expect(fetch).toHaveBeenCalledTimes(1)
  Date.now.mockReturnValue(15_000)
  await expect(getLatestVersion('offline')).resolves.toEqual({ version: '2.0.0', description: '' })
  expect(fetch).toHaveBeenCalledTimes(2)
})

test.each([
  ['HTTP error', () => new Response(null, { status: 404 })],
  ['invalid JSON', () => new Response('{')],
  ['null', () => Response.json(null)],
  ['primitive', () => Response.json('1.0.0')],
  ['missing version', () => Response.json({})],
  ['numeric version', () => Response.json({ version: 1 })],
  ['invalid version', () => Response.json({ version: 'latest' })],
])('treats a response with %s as unavailable', async (name, createResponse) => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(createResponse())
  await expect(getLatestVersion(name)).resolves.toBeUndefined()
})

test('evicts the oldest entry when the cache reaches its capacity', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ version: '1.0.0' }))
  const names = Array.from({ length: 129 }, (_, index) => `eviction-${index}`)

  await Promise.all(names.map(getLatestVersion))
  expect(fetch).toHaveBeenCalledTimes(129)
  await getLatestVersion('eviction-1')
  expect(fetch).toHaveBeenCalledTimes(129)
  await getLatestVersion('eviction-0')
  expect(fetch).toHaveBeenCalledTimes(130)
})
