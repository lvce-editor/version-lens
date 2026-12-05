import type { CodeLens } from '../CodeLens/CodeLens.ts'
import type { Document } from '../Document/Document.ts'
import { getDependencies } from '../GetDependencies/GetDependencies.ts'
import { getLatestVersion } from '../GetLatestVersion/GetLatestVersion.ts'
import { getReplacement } from '../GetReplacement/GetReplacement.ts'

export const provideCodeLenses = async ({ text, uri }: Document): Promise<CodeLens[]> => {
  let newline = text.indexOf('\n')
  let rowIndex = 0
  const dependencies = getDependencies(uri, text).map((dependency) => {
    while (newline !== -1 && newline < dependency.key.offset) {
      rowIndex++
      newline = text.indexOf('\n', newline + 1)
    }
    return { ...dependency, rowIndex }
  })
  const lenses: CodeLens[] = []
  let nextDependency = 0
  const getLenses = async (): Promise<void> => {
    while (nextDependency < dependencies.length) {
      const index = nextDependency++
      const dependency = dependencies[index]
      const latest = await getLatestVersion(dependency.registryName)
      if (!latest) {
        continue
      }
      const replacement = getReplacement(dependency, latest.version)
      lenses[index] = {
        label: replacement
          ? `Update ${dependency.key.value} to ${latest.version}`
          : `${dependency.key.value}: latest ${latest.version}`,
        rowIndex: dependency.rowIndex,
        ...(replacement && {
          action: JSON.stringify([dependency.key.offset, dependency.key.value, dependency.value.value, latest.version]),
        }),
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(6, dependencies.length) }, getLenses))
  return lenses.filter(Boolean)
}
