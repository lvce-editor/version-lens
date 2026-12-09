import { gt, minVersion, prerelease, satisfies, valid, validRange } from 'semver'
import type { Dependency } from '../Dependency/Dependency.ts'

export const getReplacement = (dependency: Dependency, version: unknown): string | undefined => {
  const { alias, range, registryName } = dependency
  if (
    typeof version !== 'string' ||
    !valid(version) ||
    !validRange(range) ||
    prerelease(version) ||
    satisfies(version, range)
  ) {
    return undefined
  }
  const minimum = minVersion(range)
  if (!minimum || !gt(version, minimum)) {
    return undefined
  }
  const prefix = /^[~^]/.test(range) && !/\s|\|/.test(range) ? range[0] : ''
  const updatedRange = `${prefix}${version}`
  return alias ? `npm:${registryName}@${updatedRange}` : updatedRange
}
