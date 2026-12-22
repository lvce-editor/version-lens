import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { getLatestVersion } from '../src/parts/GetLatestVersion/GetLatestVersion.ts'

beforeEach(() => {
  jest.spyOn(Date, 'now').mockReturnValue(0)
})

afterEach(() => {
  jest.restoreAllMocks()
  delete (globalThis as { caches?: unknown }).caches
})

const keyFor = (name: string): string => `https://version-lens.invalid/${encodeURIComponent(name)}`

const createCacheStorage = (): { entries: Map<string, string>; storage: CacheStorage } => {
  const entries = new Map<string, string>()
  const cache = {
    match: async (key: string): Promise<Response | undefined> => {
      const body = entries.get(key)
      return body === undefined ? undefined : new Response(body)
    },
    put: async (key: string, response: Response): Promise<void> => {
      entries.set(key, await response.text())
    },
  }
  const storage = { open: async (): Promise<typeof cache> => cache }
  return { entries, storage: storage as unknown as CacheStorage }
}

const useCacheStorage = (storage: unknown): void => {
  Object.defineProperty(globalThis, 'caches', { configurable: true, value: storage, writable: true })
}

test('encodes scoped names and shares pending and cached requests until the success TTL', async () => {
  const fetch = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ description: `  ${'a'.repeat(1000)}  `, version: 'v2.0.0' }))
    .mockResolvedValueOnce(Response.json({ version: '3.0.0' }))

  const first = getLatestVersion('@sample/cached')
  expect(getLatestVersion('@sample/cached')).toBe(first)
  await expect(first).resolves.toStrictEqual({ description: 'a'.repeat(998), version: '2.0.0' })
  expect(fetch).toHaveBeenCalledWith(
    'https://registry.npmjs.org/%40sample%2Fcached/latest',
    expect.objectContaining({ credentials: 'omit', redirect: 'error', signal: expect.any(AbortSignal) }),
  )

  jest.mocked(Date.now).mockReturnValue(299_999)
  expect(getLatestVersion('@sample/cached')).toBe(first)
  expect(fetch).toHaveBeenCalledTimes(1)
  jest.mocked(Date.now).mockReturnValue(300_000)
  await expect(getLatestVersion('@sample/cached')).resolves.toStrictEqual({ description: '', version: '3.0.0' })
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
  await expect(getLatestVersion('offline')).resolves.toStrictEqual({ description: '', version: '2.0.0' })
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
  const fetch = jest.spyOn(globalThis, 'fetch').mockImplementation(async (): Promise<Response> => Response.json({ version: '1.0.0' }))
  const names = Array.from({ length: 129 }, (_, index) => `eviction-${index}`)

  await Promise.all(names.map(getLatestVersion))
  expect(fetch).toHaveBeenCalledTimes(129)
  await getLatestVersion('eviction-1')
  expect(fetch).toHaveBeenCalledTimes(129)
  await getLatestVersion('eviction-0')
  expect(fetch).toHaveBeenCalledTimes(130)
})

test('serves a persisted entry younger than five minutes without a network request', async () => {
  const { entries, storage } = createCacheStorage()
  useCacheStorage(storage)
  entries.set(keyFor('persisted'), JSON.stringify({ description: 'x'.repeat(1200), fetchedAt: 0, version: '2.5.0' }))
  const fetch = jest.spyOn(globalThis, 'fetch')

  await expect(getLatestVersion('persisted')).resolves.toStrictEqual({ description: 'x'.repeat(1000), version: '2.5.0' })
  expect(fetch).not.toHaveBeenCalled()
})

test('refetches an expired persisted entry and overwrites it', async () => {
  const { entries, storage } = createCacheStorage()
  useCacheStorage(storage)
  entries.set(keyFor('expired'), JSON.stringify({ description: 'Old', fetchedAt: 0, version: '1.0.0' }))
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(Response.json({ description: 'New', version: '2.0.0' }))
  jest.mocked(Date.now).mockReturnValue(300_000)

  await expect(getLatestVersion('expired')).resolves.toStrictEqual({ description: 'New', version: '2.0.0' })
  expect(fetch).toHaveBeenCalledTimes(1)
  const body = entries.get(keyFor('expired')) ?? ''
  expect(JSON.parse(body)).toStrictEqual({ description: 'New', fetchedAt: 300_000, version: '2.0.0' })
})

test('falls back to a stale persisted entry when the refresh fails without persisting the failure', async () => {
  const { entries, storage } = createCacheStorage()
  useCacheStorage(storage)
  const stored = JSON.stringify({ description: 'Last known', fetchedAt: 0, version: '1.2.3' })
  entries.set(keyFor('stale-offline'), stored)
  const fetch = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'))
  jest.mocked(Date.now).mockReturnValue(300_000)

  await expect(getLatestVersion('stale-offline')).resolves.toStrictEqual({ description: 'Last known', version: '1.2.3' })
  expect(entries.get(keyFor('stale-offline'))).toBe(stored)

  jest.mocked(Date.now).mockReturnValue(314_999)
  await expect(getLatestVersion('stale-offline')).resolves.toStrictEqual({ description: 'Last known', version: '1.2.3' })
  expect(fetch).toHaveBeenCalledTimes(1)
  jest.mocked(Date.now).mockReturnValue(315_000)
  await expect(getLatestVersion('stale-offline')).resolves.toStrictEqual({ description: 'Last known', version: '1.2.3' })
  expect(fetch).toHaveBeenCalledTimes(2)
})

test('keeps network behaviour when Cache Storage is missing', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ version: '4.0.0' }))

  await expect(getLatestVersion('no-storage')).resolves.toStrictEqual({ description: '', version: '4.0.0' })
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('keeps network behaviour when Cache Storage throws', async () => {
  useCacheStorage({
    open: async (): Promise<never> => {
      throw new Error('storage disabled')
    },
  })
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ version: '5.0.0' }))

  await expect(getLatestVersion('throwing-storage')).resolves.toStrictEqual({ description: '', version: '5.0.0' })
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('returns the fetched value when writing to Cache Storage fails', async () => {
  useCacheStorage({
    open: async (): Promise<unknown> => ({
      match: async (): Promise<undefined> => undefined,
      put: async (): Promise<never> => {
        throw new Error('quota exceeded')
      },
    }),
  })
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ version: '6.0.0' }))

  await expect(getLatestVersion('write-fails')).resolves.toStrictEqual({ description: '', version: '6.0.0' })
})

test.each([
  ['invalid JSON', '{'],
  ['null', 'null'],
  ['invalid version', JSON.stringify({ description: '', fetchedAt: 0, version: 'latest' })],
  ['numeric version', JSON.stringify({ description: '', fetchedAt: 0, version: 1 })],
  ['missing description', JSON.stringify({ fetchedAt: 0, version: '1.0.0' })],
  ['missing timestamp', JSON.stringify({ description: '', version: '1.0.0' })],
  ['future timestamp', JSON.stringify({ description: '', fetchedAt: 1, version: '1.0.0' })],
])('ignores a corrupt persisted entry (%s)', async (label, body) => {
  const { entries, storage } = createCacheStorage()
  useCacheStorage(storage)
  entries.set(keyFor(`corrupt-${label}`), body)
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ version: '7.0.0' }))

  await expect(getLatestVersion(`corrupt-${label}`)).resolves.toStrictEqual({ description: '', version: '7.0.0' })
  expect(fetch).toHaveBeenCalledTimes(1)
})
