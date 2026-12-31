import type { Test } from '@lvce-editor/test-with-playwright'
import { content, getSettings, lens, waitForDisposed, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-reopen-timing'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update(getSettings(20))
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  await Main.openUri(file)
  const action = Locator('.EditorCodeLensAction')
  await expect(action).toHaveText(lens)

  // Reading the file moves the time of opening across the delay, so that it happens before, during and after the disposal.
  for (let i = 0; i < 15; i++) {
    await Main.closeActiveEditor()
    for (let j = 0; j < i; j++) {
      await FileSystem.readFile(file)
    }
    await Main.openUri(file)
    await expect(action).toHaveText(lens)
  }
  await WorkersView.open()
  await waitForRunning({ Command, expect, Locator })
  await Main.closeOthers()
  await waitForDisposed({ Command, expect, Locator })
}
