import { valid } from 'semver'
import type { LatestVersion } from '../LatestVersion/LatestVersion.ts'

const origin = 'https://registry.npmjs.org'

export const requestLatestVersion = async (name: string): Promise<LatestVersion | undefined> => {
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
