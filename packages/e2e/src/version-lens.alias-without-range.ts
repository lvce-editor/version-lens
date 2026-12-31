import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.alias-without-range'

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const directory = await FileSystem.getTmpDir()
  const file = `${directory}/package.json`
  const content = JSON.stringify({ dependencies: { 'alias-example': 'npm:@sample/example' } }, null, 2)
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const lenses = Locator('.EditorCodeLenses')
  await expect(lenses).toHaveText('    alias-example: latest 4.0.0')
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveCount(0)
  await Editor.shouldHaveText(content)
}
