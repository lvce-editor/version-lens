import { gt, minVersion, prerelease, satisfies, valid, validRange } from 'semver'
import { getDependencies, type Dependency } from './dependencies.ts'
import { getLatestVersion } from './npmRegistry.ts'

interface Document {
  readonly uri: string
  readonly text: string
}

interface CodeLens {
  readonly rowIndex: number
  readonly label: string
  readonly action?: string
}

const getReplacement = (dependency: Dependency, version: unknown) => {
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

export const provideCodeLenses = async ({ uri, text }: Document): Promise<CodeLens[]> => {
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
  const getLenses = async () => {
    while (nextDependency < dependencies.length) {
      const index = nextDependency++
      const dependency = dependencies[index]
      const latest = await getLatestVersion(dependency.registryName)
      if (!latest) {
        continue
      }
      const replacement = getReplacement(dependency, latest.version)
      lenses[index] = {
        rowIndex: dependency.rowIndex,
        label: replacement
          ? `Update ${dependency.key.value} to ${latest.version}`
          : `${dependency.key.value}: latest ${latest.version}`,
        ...(replacement && {
          action: JSON.stringify([dependency.key.offset, dependency.key.value, dependency.value.value, latest.version]),
        }),
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(6, dependencies.length) }, getLenses))
  return lenses.filter(Boolean)
}

export const resolveCodeLens = ({ uri, text }: Document, action: string) => {
  const [offset, name, expected, version]: unknown[] = JSON.parse(action)
  const dependency = getDependencies(uri, text).find(({ key }) => key.offset === offset && key.value === name)
  if (!dependency || dependency.value.value !== expected) {
    return undefined
  }
  const replacement = getReplacement(dependency, version)
  if (replacement) {
    return { offset: dependency.value.offset, deleted: dependency.value.length, inserted: JSON.stringify(replacement) }
  }
}
