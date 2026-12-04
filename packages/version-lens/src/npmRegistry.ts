import { valid } from 'semver'

export interface LatestVersion {
  readonly description: string
  readonly version: string
}

interface CacheEntry {
  expiresAt: number
  readonly result: Promise<LatestVersion | undefined>
}

const origin = 'https://registry.npmjs.org'
const cache = new Map<string, CacheEntry>()
const cacheSize = 128
const successTtl = 5 * 60 * 1000
const failureTtl = 15 * 1000

const requestLatestVersion = async (name: string): Promise<LatestVersion | undefined> => {
  try {
    const response = await fetch(`${origin}/${encodeURIComponent(name)}/latest`, {
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) {
      return undefined
    }
    const data: unknown = await response.json()
    if (typeof data !== 'object' || data === null || !('version' in data) || typeof data.version !== 'string') {
      return undefined
    }
    const version = valid(data.version)
    if (!version) {
      return undefined
    }
    const description =
      'description' in data && typeof data.description === 'string' ? data.description.slice(0, 1000).trim() : ''
    return { description, version }
  } catch {
    return undefined
  }
}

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
