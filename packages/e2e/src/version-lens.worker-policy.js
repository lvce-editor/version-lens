export const name = 'version-lens.worker-policy'

export const test = async ({ Command, expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'editor.hover': true })
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, '{\n  "dependencies": {\n    "lens-policy-probe": "1.0.0"\n  }\n}')
  await Main.openUri(file)
  await Command.execute('Editor.showHover', { columnIndex: 8, rowIndex: 2 })
  await expect(Locator('.EditorHover')).toContainText('Registry allowed by worker CSP')
}
