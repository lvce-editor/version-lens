export const name = 'version-lens.update'

export const test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.lineNumbers': true })
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  const content = '{\n  "dependencies": {\n    "lens-example": "^1.0.0"\n  }\n}'
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText('Update lens-example to 2.1.0')
  await expect(Locator('.LineNumber').nth(3)).toHaveText('3')
  await action.click()
  await Editor.shouldHaveText(content.replace('^1.0.0', '^2.1.0'))
  await expect(Locator('.EditorCodeLenses')).toHaveText('lens-example: latest 2.1.0')

  await Command.execute('Editor.undo')
  await Editor.shouldHaveText(content)
  await expect(action).toHaveText('Update lens-example to 2.1.0')
}
