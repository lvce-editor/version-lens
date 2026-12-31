import type { Test } from '@lvce-editor/test-with-playwright'
import { content, expectStillRunning, getSettings, lens, waitForDisposed, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-second-file'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)
  const secondFile = `${tmpDir}/nested/package.json`
  await FileSystem.mkdir(`${tmpDir}/nested`)
  await FileSystem.writeFile(secondFile, content)
  await Main.openUri(secondFile)
  await expect(action).toHaveText(lens)
  await WorkersView.open()
  const workers = await waitForRunning({ Command, expect, Locator })

  await Main.selectTab(0, 0)
  await Main.closeActiveEditor()
  await Main.selectTab(0, 1)
  await expectStillRunning({ Command }, workers)

  await Main.closeOthers()
  await waitForDisposed({ Command, expect, Locator })
}
