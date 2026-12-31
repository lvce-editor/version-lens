import type { Test } from '@lvce-editor/test-with-playwright'
import { expectStillRunning, getSettings, getSlowContent, waitForDisposed, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-pending-request'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, getSlowContent('close'))
  // Shows the workers next to the file, because the file has to be closed while the request is pending.
  await WorkersView.open()
  await Main.splitRight()
  await Main.openUri(file)
  const workers = await waitForRunning({ Command, expect, Locator })

  // The registry has not answered yet.
  await Main.closeActiveEditor()
  await expectStillRunning({ Command }, workers)
  await waitForDisposed({ Command, expect, Locator })
}
