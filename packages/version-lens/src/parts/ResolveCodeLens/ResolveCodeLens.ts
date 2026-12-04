import type { Document } from '../Document/Document.ts'
import type { TextEdit } from '../TextEdit/TextEdit.ts'
import { getDependencies } from '../GetDependencies/GetDependencies.ts'
import { getReplacement } from '../GetReplacement/GetReplacement.ts'

export const resolveCodeLens = ({ text, uri }: Document, action: string): TextEdit | undefined => {
  const [offset, name, expected, version]: unknown[] = JSON.parse(action)
  const dependency = getDependencies(uri, text).find(({ key }) => key.offset === offset && key.value === name)
  if (!dependency || dependency.value.value !== expected) {
    return undefined
  }
  const replacement = getReplacement(dependency, version)
  if (replacement) {
    return { deleted: dependency.value.length, inserted: JSON.stringify(replacement), offset: dependency.value.offset }
  }
}
