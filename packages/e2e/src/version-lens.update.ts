import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.update'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.lineNumbers': true })
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  const content = '{\n  "dependencies": {\n    "lens-example": "^1.0.0"\n  }\n}'
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText('Update lens-example to 2.1.0')
  const lineNumbers = Locator('.LineNumber')
  const dependencyLine = lineNumbers.nth(3)
  await expect(dependencyLine).toHaveText('3')
  // Clicking the rendered lens exercises its event handler and edit dispatch.
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated
  await action.click()
  await Editor.shouldHaveText(content.replace('^1.0.0', '^2.1.0'))
  const lenses = Locator('.EditorCodeLenses')
  await expect(lenses).toHaveText('lens-example: latest 2.1.0')

  await Command.execute('Editor.undo')
  await Editor.shouldHaveText(content)
  await expect(action).toHaveText('Update lens-example to 2.1.0')
}
