import type { Test } from '@lvce-editor/test-with-playwright'
import { content, getSettings, lens, waitForDisposed } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-close-all'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)
  await Main.closeAllEditors()
  await WorkersView.open()
  await waitForDisposed({ Command, expect, Locator })
  await Main.openUri(file)
  await expect(action).toHaveText(lens)
}
