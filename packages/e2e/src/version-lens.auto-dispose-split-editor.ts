import type { Test } from '@lvce-editor/test-with-playwright'
import { content, expectStillRunning, getSettings, lens, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-split-editor'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)
  await Main.splitRight()
  await Main.openUri(file)
  await expect(action).toHaveCount(2)
  await Main.closeActiveEditor()
  await expect(action).toHaveCount(1)
  await WorkersView.open()
  const workers = await waitForRunning({ Command, expect, Locator })
  await expectStillRunning({ Command }, workers)
}
