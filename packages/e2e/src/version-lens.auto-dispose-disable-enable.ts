import type { Test } from '@lvce-editor/test-with-playwright'
import { content, expectStillRunning, getSettings, lens, longDelay, waitForDisposed, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-disable-enable'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(longDelay))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)
  await WorkersView.open()
  await waitForRunning({ Command, expect, Locator })
  await Main.closeOthers()

  // Disabled and enabled again while the extension waits for its disposal.
  await Extension.disableWorkspace('builtin.version-lens')
  await waitForDisposed({ Command, expect, Locator })
  await Extension.enableWorkspace('builtin.version-lens')
  await Settings.update(getSettings(0))
  await Main.openUri(file)
  await expect(action).toHaveText(lens)
  await WorkersView.open()
  const workers = await waitForRunning({ Command, expect, Locator })
  await expectStillRunning({ Command }, workers)
  await Main.closeOthers()
  await waitForDisposed({ Command, expect, Locator })
}
