import type { LatestVersion } from '../LatestVersion/LatestVersion.ts'

export interface CacheEntry {
  expiresAt: number
  readonly result: Promise<LatestVersion | undefined>
}
