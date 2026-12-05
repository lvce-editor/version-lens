import type { CacheEntry } from '../CacheEntry/CacheEntry.ts'
import type { LatestVersion } from '../LatestVersion/LatestVersion.ts'
import { requestLatestVersion } from '../RequestLatestVersion/RequestLatestVersion.ts'

const cache = new Map<string, CacheEntry>()
const cacheSize = 128
const successTtl = 5 * 60 * 1000
const failureTtl = 15 * 1000

export const getLatestVersion = (name: string): Promise<LatestVersion | undefined> => {
  const cached = cache.get(name)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result
  }
  cache.delete(name)
  const request = async (): Promise<LatestVersion | undefined> => {
    const result = await requestLatestVersion(name)
    entry.expiresAt = Date.now() + (result ? successTtl : failureTtl)
    return result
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
