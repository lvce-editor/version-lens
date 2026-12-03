import { parseTree, type Node } from 'jsonc-parser'
import { validRange } from 'semver'

type StringNode = Node & { readonly type: 'string'; readonly value: string }

interface RegistryDependency {
  readonly alias: boolean
  readonly range: string
  readonly registryName: string
}

export interface Dependency extends RegistryDependency {
  readonly key: StringNode
  readonly value: StringNode
}

const isStringNode = (node: Node | undefined): node is StringNode =>
  node?.type === 'string' && typeof node.value === 'string'

const sections = new Set(['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'])
// npm package names cannot contain URL delimiters. Keep the scope separator in the parsed name.
const packageName = /^(?:@[a-z\d][a-z\d._-]*\/)?[a-z\d][a-z\d._-]*$/i
const tag = /^[a-z][a-z\d._-]*$/i

const registryDependency = (name: string, specifier: string): RegistryDependency | undefined => {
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

export const getDependencies = (uri: string, text: string): Dependency[] => {
  if (!/(?:^|\/)package\.json$/.test(uri)) {
    return []
  }
  const root = parseTree(text, [], { allowTrailingComma: true })
  if (root?.type !== 'object') {
    return []
  }
  const dependencies: Dependency[] = []
  const sectionsInFile = root.children ?? []
  for (const section of sectionsInFile) {
    const [sectionName, sectionValue] = section.children ?? []
    if (!isStringNode(sectionName) || !sections.has(sectionName.value) || sectionValue?.type !== 'object') {
      continue
    }
    const dependenciesInSection = sectionValue.children ?? []
    for (const dependency of dependenciesInSection) {
      const [key, value] = dependency.children ?? []
      if (!isStringNode(key) || !isStringNode(value)) {
        continue
      }
      const registry = registryDependency(key.value, value.value)
      if (!registry) {
        continue
      }
      dependencies.push({ ...registry, key, value })
    }
  }
  return dependencies
}

const containsOffset = (node: Node, offset: number): boolean =>
  offset >= node.offset && offset < node.offset + node.length

export const getDependencyAtOffset = (uri: string, text: string, offset: number): Dependency | undefined =>
  getDependencies(uri, text).find(({ key, value }) => containsOffset(key, offset) || containsOffset(value, offset))
