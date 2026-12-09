import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.hover'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.hover': true })
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, '{\n  "dependencies": {\n    "lens-example": "^1.0.0"\n  }\n}')
  await Main.openUri(file)
  await Command.execute('Editor.showHover', { columnIndex: 8, rowIndex: 2 })
  const hover = Locator('.EditorHover')
  await expect(hover).toContainText('Declared: ^1.0.0')
  await expect(hover).toContainText('Latest: 2.1.0')
  await expect(hover).toContainText('Mock package description')
}
