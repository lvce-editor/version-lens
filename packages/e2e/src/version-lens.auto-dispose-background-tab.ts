import type { Test } from '@lvce-editor/test-with-playwright'
import { content, expectStillRunning, getSettings, lens, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-background-tab'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)
  const otherFile = `${tmpDir}/other.txt`
  await FileSystem.writeFile(otherFile, 'other')
  await Main.openUri(otherFile)
  await WorkersView.open()
  const workers = await waitForRunning({ Command, expect, Locator })
  await expectStillRunning({ Command }, workers)

  await Main.selectTab(0, 0)
  await expect(action).toHaveText(lens)
  await Main.selectTab(0, 2)
  await expectStillRunning({ Command }, workers)
}
