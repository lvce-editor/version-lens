import { openManifest } from '../version-lens-test.js'

export const name = 'version-lens.ignore-non-registry'

export const test = async (context) => {
  const { expect, Locator } = context
  const content = JSON.stringify(
    {
      dependencies: { 'lens-example': 'file:../example', '@sample/example': '^3.0.0' },
      devDependencies: { 'lens-example': 'workspace:*' },
      optionalDependencies: { 'lens-example': 'https://example.test/package.tgz' },
      peerDependencies: { 'lens-example': 'git+https://example.test/example.git' },
    },
    null,
    2,
  )
  await openManifest(context, content)

  await expect(Locator('.EditorCodeLenses')).toHaveText('Update @sample/example to 4.0.0')
}
