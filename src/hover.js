import { getDependencyAtOffset } from './dependencies.js'
import { getLatestVersion } from './npmRegistry.js'

export const provideHover = async ({ uri, text }, offset) => {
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
