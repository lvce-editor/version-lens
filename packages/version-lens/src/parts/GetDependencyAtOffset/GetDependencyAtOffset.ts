import type { Dependency } from '../Dependency/Dependency.ts'
import { containsOffset } from '../ContainsOffset/ContainsOffset.ts'
import { getDependencies } from '../GetDependencies/GetDependencies.ts'

export const getDependencyAtOffset = (uri: string, text: string, offset: number): Dependency | undefined =>
  getDependencies(uri, text).find(({ key, value }) => containsOffset(key, offset) || containsOffset(value, offset))
