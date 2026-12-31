import type { Test } from '@lvce-editor/test-with-playwright'
import { content, expectStillRunning, getSettings, lens, longDelay, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-reopen-before'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(longDelay))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)
  await WorkersView.open()
  const workers = await waitForRunning({ Command, expect, Locator })

  await Main.closeOthers()
  await expectStillRunning({ Command }, workers)
  await Main.openUri(file)
  await expect(action).toHaveText(lens)
  await WorkersView.open()
  await expectStillRunning({ Command }, workers)
}
