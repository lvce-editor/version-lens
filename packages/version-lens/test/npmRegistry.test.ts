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
    .mockResolvedValueOnce(Response.json({ description: `  ${'a'.repeat(1000)}  `, version: 'v2.0.0' }))
    .mockResolvedValueOnce(Response.json({ version: '3.0.0' }))

  const first = getLatestVersion('@sample/cached')
  expect(getLatestVersion('@sample/cached')).toBe(first)
  await expect(first).resolves.toEqual({ description: 'a'.repeat(998), version: '2.0.0' })
  expect(fetch).toHaveBeenCalledWith(
    'https://registry.npmjs.org/%40sample%2Fcached/latest',
    expect.objectContaining({ credentials: 'omit', redirect: 'error', signal: expect.any(AbortSignal) }),
  )

  jest.mocked(Date.now).mockReturnValue(299_999)
  expect(getLatestVersion('@sample/cached')).toBe(first)
  expect(fetch).toHaveBeenCalledTimes(1)
  jest.mocked(Date.now).mockReturnValue(300_000)
  await expect(getLatestVersion('@sample/cached')).resolves.toEqual({ description: '', version: '3.0.0' })
  expect(fetch).toHaveBeenCalledTimes(2)
})

test('caches a failed lookup briefly before retrying', async () => {
  const fetch = jest
    .spyOn(globalThis, 'fetch')
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(Response.json({ description: 123, version: '2.0.0' }))

  await expect(getLatestVersion('offline')).resolves.toBeUndefined()
  jest.mocked(Date.now).mockReturnValue(14_999)
  await expect(getLatestVersion('offline')).resolves.toBeUndefined()
  expect(fetch).toHaveBeenCalledTimes(1)
  jest.mocked(Date.now).mockReturnValue(15_000)
  await expect(getLatestVersion('offline')).resolves.toEqual({ description: '', version: '2.0.0' })
  expect(fetch).toHaveBeenCalledTimes(2)
})

test.each([
  ['HTTP error', (): Response => new Response(null, { status: 404 })],
  ['invalid JSON', (): Response => new Response('{')],
  ['null', (): Response => Response.json(null)],
  ['primitive', (): Response => Response.json('1.0.0')],
  ['missing version', (): Response => Response.json({})],
  ['numeric version', (): Response => Response.json({ version: 1 })],
  ['invalid version', (): Response => Response.json({ version: 'latest' })],
] as const)('treats a response with %s as unavailable', async (name, createResponse) => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(createResponse())
  await expect(getLatestVersion(name)).resolves.toBeUndefined()
})

test('evicts the oldest entry when the cache reaches its capacity', async () => {
  const fetch = jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (): Promise<Response> => Response.json({ version: '1.0.0' }))
  const names = Array.from({ length: 129 }, (_, index) => `eviction-${index}`)

  await Promise.all(names.map(getLatestVersion))
  expect(fetch).toHaveBeenCalledTimes(129)
  await getLatestVersion('eviction-1')
  expect(fetch).toHaveBeenCalledTimes(129)
  await getLatestVersion('eviction-0')
  expect(fetch).toHaveBeenCalledTimes(130)
})
