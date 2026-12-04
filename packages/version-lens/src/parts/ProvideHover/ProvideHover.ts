import type { HoverProvider } from '@lvce-editor/api'
import { getDependencyAtOffset } from '../GetDependencyAtOffset/GetDependencyAtOffset.ts'
import { getLatestVersion } from '../GetLatestVersion/GetLatestVersion.ts'

export const provideHover: HoverProvider['provideHover'] = async ({ text, uri }, offset) => {
  const dependency = getDependencyAtOffset(uri, text, offset)
  if (!dependency) {
    return undefined
  }
  const { registryName, value } = dependency
  const latest = await getLatestVersion(registryName)
  const documentation = [registryName, `Declared: ${value.value}`, `Latest: ${latest?.version ?? 'unavailable'}`]
  if (latest?.description) {
    documentation.push(latest.description)
  }
  return { documentation: documentation.join(' · '), documentationFormat: 'plaintext' }
}
