import type { Test } from '@lvce-editor/test-with-playwright'
import { content, getSettings, lens } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-replace-file'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)
  const secondFile = `${tmpDir}/nested/package.json`
  await FileSystem.mkdir(`${tmpDir}/nested`)
  await FileSystem.writeFile(secondFile, content)
  const lenses = Locator('.EditorCodeLenses')

  // The next file is opened right after the only matching file was closed.
  for (const uri of [secondFile, file, secondFile, file]) {
    await Main.closeActiveEditor()
    await expect(lenses).toHaveCount(0)
    await Main.openUri(uri)
    await expect(action).toHaveText(lens)
  }
}
