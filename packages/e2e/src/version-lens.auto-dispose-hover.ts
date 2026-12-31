import type { Test } from '@lvce-editor/test-with-playwright'
import { content, expectStillRunning, getSettings, waitForDisposed, waitForRunning } from './_autoDispose.ts'

export const name = 'version-lens.auto-dispose-hover'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Settings, WorkersView }) => {
  await Settings.update({ ...getSettings(0), 'editor.extensionCodeLens': false })
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/package.json`
  await FileSystem.writeFile(file, content)
  const hover = Locator('.EditorHover')

  for (let i = 0; i < 3; i++) {
    await Main.openUri(file)
    await Command.execute('Editor.showHover', { columnIndex: 8, rowIndex: 2 })
    await expect(hover).toContainText('Latest: 2.1.0')
    await WorkersView.open()
    const workers = await waitForRunning({ Command, expect, Locator })
    await expectStillRunning({ Command }, workers)
    await Main.closeOthers()
    await waitForDisposed({ Command, expect, Locator })
  }
}
