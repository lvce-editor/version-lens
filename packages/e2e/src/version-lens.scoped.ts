import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.scoped'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.hover': true })
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, '{\n  "devDependencies": {\n    "example": "npm:@sample/example@^3"\n  }\n}')
  await Main.openUri(file)
  await Command.execute('Editor.showHover', { columnIndex: 22, rowIndex: 2 })
  const hover = Locator('.EditorHover')
  await expect(hover).toContainText('@sample/example')
  await expect(hover).toContainText('Latest: 4.0.0')
}
