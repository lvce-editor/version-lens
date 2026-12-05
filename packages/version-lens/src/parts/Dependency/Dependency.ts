import type { RegistryDependency } from '../RegistryDependency/RegistryDependency.ts'
import type { StringNode } from '../StringNode/StringNode.ts'

export interface Dependency extends RegistryDependency {
  readonly key: StringNode
  readonly value: StringNode
}
