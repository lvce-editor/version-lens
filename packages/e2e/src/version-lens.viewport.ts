import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.viewport'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.lineNumbers': true })
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  const content = '{\n' + '\n'.repeat(99) + '  "dependencies": {\n    "lens-example": "^1.0.0"\n  }\n}'
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveCount(0)
  await Editor.setCursor(101, 4)
  await expect(action).toHaveText('Update lens-example to 2.1.0')
  await Editor.shouldHaveSelections(new Uint32Array([101, 4, 101, 4]))

  await Command.execute('Editor.cursorUp')
  await Editor.shouldHaveSelections(new Uint32Array([100, 4, 100, 4]))
  await Command.execute('Editor.cursorDown')
  await Editor.shouldHaveSelections(new Uint32Array([101, 4, 101, 4]))
}
