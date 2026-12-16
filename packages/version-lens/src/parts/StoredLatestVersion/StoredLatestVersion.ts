import { valid } from 'semver'
import type { LatestVersion } from '../LatestVersion/LatestVersion.ts'

export interface StoredLatestVersion {
  readonly fetchedAt: number
  readonly latestVersion: LatestVersion
}

const cacheName = 'version-lens-npm-v1'
const keyOrigin = 'https://version-lens.invalid'
const maxDescriptionLength = 1000

const getCacheStorage = (): CacheStorage | undefined => globalThis.caches

const createKey = (name: string): string => `${keyOrigin}/${encodeURIComponent(name)}`

const parseStoredLatestVersion = (data: unknown): StoredLatestVersion | undefined => {
  if (
    typeof data !== 'object' ||
    data === null ||
    !('version' in data) ||
    typeof data.version !== 'string' ||
    !valid(data.version) ||
    !('description' in data) ||
    typeof data.description !== 'string' ||
    !('fetchedAt' in data) ||
    typeof data.fetchedAt !== 'number' ||
    !Number.isFinite(data.fetchedAt)
  ) {
    return undefined
  }
  return {
    fetchedAt: data.fetchedAt,
    latestVersion: {
      description: data.description.slice(0, maxDescriptionLength).trim(),
      version: data.version,
    },
  }
}

// Any failure (missing Cache Storage, a throwing cache, corrupt data) is treated as a miss,
// so lookups fall back to the network exactly as they did before persistence existed.
export const readStoredLatestVersion = async (name: string): Promise<StoredLatestVersion | undefined> => {
  try {
    const storage = getCacheStorage()
    if (!storage) {
      return undefined
    }
    const cache = await storage.open(cacheName)
    const response = await cache.match(createKey(name))
    if (!response) {
      return undefined
    }
    const data: unknown = await response.json()
    return parseStoredLatestVersion(data)
  } catch {
    return undefined
  }
}

export const writeStoredLatestVersion = async (
  name: string,
  latestVersion: LatestVersion,
  fetchedAt: number,
): Promise<void> => {
  try {
    const storage = getCacheStorage()
    if (!storage) {
      return
    }
    const cache = await storage.open(cacheName)
    const body = JSON.stringify({ description: latestVersion.description, fetchedAt, version: latestVersion.version })
    await cache.put(createKey(name), new Response(body, { headers: { 'content-type': 'application/json' } }))
  } catch {
    // Persistence is best effort; the lookup result is still valid without it.
  }
}
