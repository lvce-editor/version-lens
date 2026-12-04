export const openManifest = async ({ FileSystem, Main, Settings }, content, name = 'package.json') => {
  await Settings.update({ 'editor.extensionCodeLens': true, 'editor.hover': true })
  const directory = await FileSystem.getTmpDir()
  const file = `${directory}/${name}`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
}

const manifest = (section, name, specifier) => JSON.stringify({ [section]: { [name]: specifier } }, null, 2)

export const testUpdate =
  ({ section = 'dependencies', name = 'lens-example', declared, replacement, latest = '2.1.0' }) =>
  async (context) => {
    const { Editor, expect, Locator } = context
    await openManifest(context, manifest(section, name, declared))

    const action = Locator('.EditorCodeLensAction')
    await expect(action).toHaveText(`Update ${name} to ${latest}`)
    await action.click()
    await Editor.shouldHaveText(manifest(section, name, replacement))
    await expect(Locator('.EditorCodeLenses')).toHaveText(`${name}: latest ${latest}`)
    await expect(action).toHaveCount(0)
  }

export const testReadOnly =
  ({ name = 'lens-example', declared, latest = '2.1.0' }) =>
  async (context) => {
    const { Editor, expect, Locator } = context
    const content = manifest('dependencies', name, declared)
    await openManifest(context, content)

    await expect(Locator('.EditorCodeLenses')).toHaveText(`${name}: latest ${latest}`)
    await expect(Locator('.EditorCodeLensAction')).toHaveCount(0)
    await Editor.shouldHaveText(content)
  }

export const testRegistryFailure = (name) => async (context) => {
  const { Command, expect, Locator } = context
  const content = JSON.stringify({ dependencies: { [name]: '^1.0.0', 'lens-example': '^1.0.0' } }, null, 2)
  await openManifest(context, content)

  const lenses = Locator('.EditorCodeLenses')
  await expect(lenses).toHaveText('Update lens-example to 2.1.0')
  await Command.execute('Editor.showHover', { columnIndex: 8, rowIndex: 2 })
  const hover = Locator('.EditorHover')
  await expect(hover).toContainText(name)
  await expect(hover).toContainText('Latest: unavailable')
}
