import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.unavailable'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.hover': true })
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, '{\n  "optionalDependencies": {\n    "lens-missing": "1.0.0"\n  }\n}')
  await Main.openUri(file)
  await Command.execute('Editor.showHover', { columnIndex: 8, rowIndex: 2 })
  const hover = Locator('.EditorHover')
  await expect(hover).toContainText('Declared: 1.0.0')
  await expect(hover).toContainText('Latest: unavailable')
}
