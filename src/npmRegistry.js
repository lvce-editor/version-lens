import { valid } from 'semver'

const origin = 'https://registry.npmjs.org'
const cache = new Map()
const cacheSize = 128
const successTtl = 5 * 60 * 1000
const failureTtl = 15 * 1000

const requestLatestVersion = async (name) => {
  try {
    const response = await fetch(`${origin}/${encodeURIComponent(name)}/latest`, {
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) {
      return undefined
    }
    const data = await response.json()
    const version = typeof data?.version === 'string' && valid(data.version)
    if (!version) {
      return undefined
    }
    const description = typeof data.description === 'string' ? data.description.slice(0, 1000).trim() : ''
    return { version, description }
  } catch {
    return undefined
  }
}

export const getLatestVersion = (name) => {
  const cached = cache.get(name)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result
  }
  cache.delete(name)
  const entry = {
    expiresAt: Infinity,
    result: requestLatestVersion(name).then((result) => {
      entry.expiresAt = Date.now() + (result ? successTtl : failureTtl)
      return result
    }),
  }
  cache.set(name, entry)
  if (cache.size > cacheSize) {
    cache.delete(cache.keys().next().value)
  }
  return entry.result
}
