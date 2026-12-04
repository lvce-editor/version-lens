import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.toggle-hints'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': false, 'editor.hover': true })
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  const content = '{\n  "dependencies": {\n    "lens-example": "^1.0.0"\n  }\n}'
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const lenses = Locator('.EditorCodeLenses')
  await expect(lenses).toHaveCount(0)
  await Settings.update({ 'editor.extensionCodeLens': true })
  await expect(lenses).toContainText('Update lens-example to 2.1.0')
  await Settings.update({ 'editor.extensionCodeLens': false })
  await expect(lenses).toHaveCount(0)
  await Editor.shouldHaveText(content)
  await Command.execute('Editor.showHover', { columnIndex: 8, rowIndex: 2 })
  const hover = Locator('.EditorHover')
  await expect(hover).toContainText('Latest: 2.1.0')
}
