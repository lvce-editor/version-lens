import type { CacheEntry } from '../CacheEntry/CacheEntry.ts'
import type { LatestVersion } from '../LatestVersion/LatestVersion.ts'
import { requestLatestVersion } from '../RequestLatestVersion/RequestLatestVersion.ts'
import { readStoredLatestVersion, writeStoredLatestVersion } from '../StoredLatestVersion/StoredLatestVersion.ts'

const cache = new Map<string, CacheEntry>()
const cacheSize = 128
const successTtl = 5 * 60 * 1000
const failureTtl = 15 * 1000

interface Resolution {
  readonly expiresAt: number
  readonly result: LatestVersion | undefined
}

const resolveLatestVersion = async (name: string): Promise<Resolution> => {
  const stored = await readStoredLatestVersion(name)
  const now = Date.now()
  if (stored && stored.fetchedAt <= now && now - stored.fetchedAt < successTtl) {
    return { expiresAt: stored.fetchedAt + successTtl, result: stored.latestVersion }
  }
  const result = await requestLatestVersion(name)
  if (result) {
    const fetchedAt = Date.now()
    await writeStoredLatestVersion(name, result, fetchedAt)
    return { expiresAt: fetchedAt + successTtl, result }
  }
  // A failed refresh keeps the last known value (even if stale) and is never persisted itself.
  return { expiresAt: Date.now() + failureTtl, result: stored?.latestVersion }
}

export const getLatestVersion = (name: string): Promise<LatestVersion | undefined> => {
  const cached = cache.get(name)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result
  }
  cache.delete(name)
  const request = async (): Promise<LatestVersion | undefined> => {
    const resolution = await resolveLatestVersion(name)
    entry.expiresAt = resolution.expiresAt
    return resolution.result
  }
  const entry: CacheEntry = { expiresAt: Infinity, result: request() }
  cache.set(name, entry)
  if (cache.size > cacheSize) {
    const oldest = cache.keys().next()
    if (!oldest.done) {
      cache.delete(oldest.value)
    }
  }
  return entry.result
}
