import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.update-scoped-alias'

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const directory = await FileSystem.getTmpDir()
  const file = `${directory}/package.json`
  const content = JSON.stringify({ dependencies: { 'alias-example': 'npm:@sample/example@^3' } }, null, 2)
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText('Update alias-example to 4.0.0')
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Exercise the rendered Code Lens click handler.
  await action.click()
  await Editor.shouldHaveText(
    JSON.stringify({ dependencies: { 'alias-example': 'npm:@sample/example@^4.0.0' } }, null, 2),
  )
  const lenses = Locator('.EditorCodeLenses')
  await expect(lenses).toHaveText('alias-example: latest 4.0.0')
  await expect(action).toHaveCount(0)
}
