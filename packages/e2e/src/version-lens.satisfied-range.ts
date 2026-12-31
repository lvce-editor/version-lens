import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.satisfied-range'

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const directory = await FileSystem.getTmpDir()
  const file = `${directory}/package.json`
  const content = JSON.stringify({ dependencies: { 'lens-example': '^2.0.0' } }, null, 2)
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const lenses = Locator('.EditorCodeLenses')
  await expect(lenses).toHaveText('    lens-example: latest 2.1.0')
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveCount(0)
  await Editor.shouldHaveText(content)
}
