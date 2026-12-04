import { openManifest } from '../version-lens-test.js'

export const name = 'version-lens.ignore-nested-dependencies'

export const test = async (context) => {
  const { expect, Locator } = context
  const content = JSON.stringify(
    {
      metadata: { dependencies: { 'lens-example': '^1.0.0' } },
      dependencies: { '@sample/example': '^3.0.0' },
    },
    null,
    2,
  )
  await openManifest(context, content)

  await expect(Locator('.EditorCodeLenses')).toHaveText('Update @sample/example to 4.0.0')
}
