import { validRange } from 'semver'
import type { RegistryDependency } from '../RegistryDependency/RegistryDependency.ts'

// npm package names cannot contain URL delimiters. Keep the scope separator in the parsed name.
const packageName = /^(?:@[a-z\d][a-z\d._-]*\/)?[a-z\d][a-z\d._-]*$/i
const tag = /^[a-z][a-z\d._-]*$/i

export const getRegistryDependency = (name: string, specifier: string): RegistryDependency | undefined => {
  if (!packageName.test(name)) {
    return undefined
  }
  if (specifier.startsWith('npm:')) {
    const target = specifier.slice(4)
    const separator = target.indexOf('@', 1)
    const registryName = separator === -1 ? target : target.slice(0, separator)
    const range = separator === -1 ? '*' : target.slice(separator + 1)
    if (packageName.test(registryName) && (validRange(range) || tag.test(range))) {
      return { alias: true, range, registryName }
    }
    return undefined
  }
  if (validRange(specifier) || tag.test(specifier)) {
    return { alias: false, range: specifier, registryName: name }
  }
  return undefined
}
