import { openManifest } from '../version-lens-test.js'

export const name = 'version-lens.update-jsonc'

export const test = async (context) => {
  const { Editor, expect, Locator } = context
  const content = [
    '{',
    '  "description": "Pin ^1.0.0 in the docs",',
    '  "dependencies": {',
    '    // Keep this comment with the dependency.',
    '    "lens-example": "^1.0.0",',
    '  },',
    '}',
  ].join('\n')
  await openManifest(context, content)

  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText('Update lens-example to 2.1.0')
  await action.click()
  await Editor.shouldHaveText(content.replace('"lens-example": "^1.0.0"', '"lens-example": "^2.1.0"'))
}
