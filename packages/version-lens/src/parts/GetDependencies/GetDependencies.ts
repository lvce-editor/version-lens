import { parseTree, type Node } from 'jsonc-parser'
import type { Dependency } from '../Dependency/Dependency.ts'
import { getRegistryDependency } from '../GetRegistryDependency/GetRegistryDependency.ts'
import { isStringNode } from '../IsStringNode/IsStringNode.ts'

const sections = new Set(['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'])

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
    const [sectionName, sectionValue] = (section.children ?? []) as readonly (Node | undefined)[]
    if (!isStringNode(sectionName) || !sections.has(sectionName.value) || sectionValue?.type !== 'object') {
      continue
    }
    const dependenciesInSection = sectionValue.children ?? []
    for (const dependency of dependenciesInSection) {
      const [key, value] = dependency.children ?? []
      if (!isStringNode(key) || !isStringNode(value)) {
        continue
      }
      const registry = getRegistryDependency(key.value, value.value)
      if (!registry) {
        continue
      }
      dependencies.push({ ...registry, key, value })
    }
  }
  return dependencies
}
