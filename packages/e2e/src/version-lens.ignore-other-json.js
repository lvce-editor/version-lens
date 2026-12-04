import { openManifest } from '../version-lens-test.js'

export const name = 'version-lens.ignore-other-json'

export const test = async (context) => {
  const { Command, expect, Locator } = context
  const content = JSON.stringify({ dependencies: { 'lens-example': '^1.0.0' } }, null, 2)
  await openManifest(context, content)
  const lenses = Locator('.EditorCodeLenses')
  await expect(lenses).toHaveText('Update lens-example to 2.1.0')

  await openManifest(context, content, 'config.json')
  await Command.execute('Editor.showHover', { columnIndex: 8, rowIndex: 2 })
  await expect(Locator('.EditorHover')).toHaveCount(0)
  await expect(lenses).toHaveCount(0)
}
