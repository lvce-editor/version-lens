import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.registry-network-error'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const directory = await FileSystem.getTmpDir()
  const file = `${directory}/package.json`
  const content = '{\n  "dependencies": {\n    "lens-network-error": "^1.0.0",\n    "lens-example": "^1.0.0"\n  }\n}'
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const lenses = Locator('.EditorCodeLenses')
  await expect(lenses).toHaveText('    Update lens-example to 2.1.0')
  await Command.execute('Editor.showHover', { columnIndex: 8, rowIndex: 2 })
  const hover = Locator('.EditorHover')
  await expect(hover).toContainText('lens-network-error')
  await expect(hover).toContainText('Latest: unavailable')
}
