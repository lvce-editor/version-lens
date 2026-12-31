import type { Test } from '@lvce-editor/test-with-playwright'
import { expectStillRunning, getSettings, getSlowContent, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-reopen-pending-request'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, getSlowContent('reopen'))
  // Shows the workers next to the file, because the file has to be closed while the request is pending.
  await WorkersView.open()
  await Main.splitRight()
  await Main.openUri(file)
  await waitForRunning({ Command, expect, Locator })
  await Main.closeActiveEditor()

  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText('Update lens-slow-reopen to 5.0.0')
  const workers = await waitForRunning({ Command, expect, Locator })
  await expectStillRunning({ Command }, workers)
}
