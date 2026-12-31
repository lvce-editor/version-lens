import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.ignore-nested-dependencies'

export const test: Test = async ({ expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const directory = await FileSystem.getTmpDir()
  const file = `${directory}/package.json`
  const content = JSON.stringify(
    {
      dependencies: { '@sample/example': '^3.0.0' },
      metadata: { dependencies: { 'lens-example': '^1.0.0' } },
    },
    null,
    2,
  )
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const lenses = Locator('.EditorCodeLenses')

  await expect(lenses).toHaveText('    Update @sample/example to 4.0.0')
}
