import { parseTree } from 'jsonc-parser'
import { validRange } from 'semver'

const sections = new Set(['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'])
// npm package names cannot contain URL delimiters. Keep the scope separator in the parsed name.
const packageName = /^(?:@[a-z\d][a-z\d._-]*\/)?[a-z\d][a-z\d._-]*$/i
const tag = /^[a-z][a-z\d._-]*$/i

const registryDependency = (name, specifier) => {
  if (!packageName.test(name)) {
    return undefined
  }
  if (specifier.startsWith('npm:')) {
    const target = specifier.slice(4)
    const separator = target.indexOf('@', 1)
    const registryName = separator === -1 ? target : target.slice(0, separator)
    const range = separator === -1 ? '*' : target.slice(separator + 1)
    if (packageName.test(registryName) && (validRange(range) || tag.test(range))) {
      return { registryName, range, alias: true }
    }
    return undefined
  }
  if (validRange(specifier) || tag.test(specifier)) {
    return { registryName: name, range: specifier, alias: false }
  }
  return undefined
}

export const getDependencies = (uri, text) => {
  if (!/(?:^|\/)package\.json$/.test(uri)) {
    return []
  }
  const root = parseTree(text, [], { allowTrailingComma: true })
  if (root?.type !== 'object') {
    return []
  }
  const dependencies = []
  for (const section of root.children ?? []) {
    const [sectionName, sectionValue] = section.children ?? []
    if (!sections.has(sectionName?.value) || sectionValue?.type !== 'object') {
      continue
    }
    for (const dependency of sectionValue.children ?? []) {
      const [key, value] = dependency.children ?? []
      if (key?.type !== 'string' || value?.type !== 'string') {
        continue
      }
      const registry = registryDependency(key.value, value.value)
      if (registry) {
        dependencies.push({ ...registry, key, value })
      }
    }
  }
  return dependencies
}

const containsOffset = (node, offset) => offset >= node.offset && offset < node.offset + node.length

export const getDependencyAtOffset = (uri, text, offset) =>
  getDependencies(uri, text).find(({ key, value }) => containsOffset(key, offset) || containsOffset(value, offset))
