import type { Test } from '@lvce-editor/test-with-playwright'
import { content, getSettings, lens, waitForDisposed, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-reopen-during'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)

  // Each file is opened directly after closing the previous one, while its workers are being disposed.
  for (let i = 0; i < 10; i++) {
    await Main.closeActiveEditor()
    await Main.openUri(file)
    await expect(action).toHaveText(lens)
  }
  await WorkersView.open()
  await waitForRunning({ Command, expect, Locator })
  await Main.closeOthers()
  await waitForDisposed({ Command, expect, Locator })
}
