import type { Test } from '@lvce-editor/test-with-playwright'
import { content, expectStillRunning, getSettings, lens, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-default-delay'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  const { 'extensions.autoDisposeDelay': _, ...settings } = getSettings(0)
  await Settings.update(settings)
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
}
