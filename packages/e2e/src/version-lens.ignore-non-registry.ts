import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.ignore-non-registry'

export const test: Test = async ({ expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const directory = await FileSystem.getTmpDir()
  const file = `${directory}/package.json`
  const content = JSON.stringify(
    {
      dependencies: { '@sample/example': '^3.0.0', 'lens-example': 'file:../example' },
      devDependencies: { 'lens-example': 'workspace:*' },
      optionalDependencies: { 'lens-example': 'https://example.test/package.tgz' },
      peerDependencies: { 'lens-example': 'git+https://example.test/example.git' },
    },
    null,
    2,
  )
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const lenses = Locator('.EditorCodeLenses')

  await expect(lenses).toHaveText('    Update @sample/example to 4.0.0')
}
