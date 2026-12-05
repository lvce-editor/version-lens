import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'version-lens.update-jsonc'

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const directory = await FileSystem.getTmpDir()
  const file = `${directory}/package.json`
  const content = [
    '{',
    '  "description": "Pin ^1.0.0 in the docs",',
    '  "dependencies": {',
    '    // Keep this comment with the dependency.',
    '    "lens-example": "^1.0.0",',
    '  },',
    '}',
  ].join('\n')
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)

  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText('Update lens-example to 2.1.0')
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Exercise the rendered Code Lens click handler.
  await action.click()
  await Editor.shouldHaveText(content.replace('"lens-example": "^1.0.0"', '"lens-example": "^2.1.0"'))
}
