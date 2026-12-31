import type { Test } from '@lvce-editor/test-with-playwright'
import { content, getSettings, lens, waitForDisposed, waitForStarted } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-close-during-activation'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  // Shows the workers next to the file, because the file has to be closed while the extension is starting.
  await WorkersView.open()
  await Main.splitRight()
  await Main.openUri(file)
  await waitForStarted({ Command })
  await Main.closeActiveEditor()
  await waitForDisposed({ Command, expect, Locator })

  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)
}
