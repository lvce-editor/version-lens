import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.ignore-other-json'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const directory = await FileSystem.getTmpDir()
  const content = JSON.stringify({ dependencies: { 'lens-example': '^1.0.0' } }, null, 2)
  await FileSystem.writeFile(`${directory}/package.json`, content)
  await Main.openUri(`${directory}/package.json`)
  const lenses = Locator('.EditorCodeLenses')
  await expect(lenses).toHaveText('    Update lens-example to 2.1.0')

  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const otherDirectory = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${otherDirectory}/config.json`, content)
  await Main.openUri(`${otherDirectory}/config.json`)
  await Command.execute('Editor.showHover', { columnIndex: 8, rowIndex: 2 })
  const hover = Locator('.EditorHover')
  await expect(hover).toHaveCount(0)
  await expect(lenses).toHaveCount(0)
}
