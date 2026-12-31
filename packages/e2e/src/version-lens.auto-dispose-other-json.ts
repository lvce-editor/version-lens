import type { Test } from '@lvce-editor/test-with-playwright'
import { content, expectStillRunning, getSettings, lens, waitForDisposed } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-other-json'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(0))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)
  const otherFile = `${tmpDir}/tsconfig.json`
  await FileSystem.writeFile(otherFile, content)
  await Main.closeActiveEditor()
  await Main.openUri(otherFile)
  await WorkersView.open()
  await waitForDisposed({ Command, expect, Locator })
  await expectStillRunning({ Command }, [])
}
