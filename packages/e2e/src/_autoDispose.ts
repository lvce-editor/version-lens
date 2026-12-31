import type { TestApi } from '@lvce-editor/test-with-playwright'

type Api = Pick<TestApi, 'Command'>
type WaitApi = Pick<TestApi, 'Command' | 'expect' | 'Locator'>

interface Worker {
  readonly id: string
  readonly name: string
}

const extensionWorkerName = 'builtin.version-lens'
const registryWorkerName = 'Version Lens Registry Worker'

export const lens = 'Update lens-example to 2.1.0'
export const content = '{\n  "dependencies": {\n    "lens-example": "^1.0.0"\n  }\n}'
// The name must be unique for each test, because the extension stores the versions of packages.
export const getSlowContent = (name: string): string => content.replace('lens-example', () => `lens-slow-${name}`)

// Never reached during a test.
export const longDelay = 60 * 60 * 1000

export const getSettings = (delay: number): Record<string, unknown> => ({
  'editor.extensionCodeLens': true,
  'editor.hover': true,
  'extensions.autoDisposeDelay': delay,
})

// Needs an open Workers view. Reads the workers that exist in the browser, not the state of the extension system.
export const getVersionLensWorkers = async ({ Command }: Api): Promise<readonly string[]> => {
  const components = await Command.execute('ComponentState.getComponents')
  const component = components.find(({ moduleId }: { readonly moduleId: string }) => moduleId === 'Workers')
  await Command.execute('Viewlet.executeViewletCommand', component.uid, 'refresh')
  const { workers } = await Command.execute('ComponentState.getState', component.uid)
  return workers
    .filter(({ name }: Worker) => name.endsWith(extensionWorkerName) || name === registryWorkerName)
    .map(({ id, name }: Worker) => `${name}#${id}`)
    .toSorted((left: string, right: string) => left.localeCompare(right))
}

const waitForWorkers = async (api: Api, isExpected: (workers: readonly string[]) => boolean): Promise<readonly string[]> => {
  const deadline = performance.now() + 10_000
  let workers = await getVersionLensWorkers(api)
  // eslint-disable-next-line e2e/no-manual-retry -- The locator assertions give up after two seconds, which is too short for a slow request on a busy machine.
  while (!isExpected(workers) && performance.now() < deadline) {
    workers = await getVersionLensWorkers(api)
  }
  if (isExpected(workers)) {
    return workers
  }
  throw new Error(`Unexpected version lens workers ${JSON.stringify(workers)}`)
}

const waitForWorkerCount = async ({ Command, expect, Locator }: WaitApi, count: number): Promise<readonly string[]> => {
  const workers = await waitForWorkers({ Command }, ({ length }) => length === count * 2)
  const extensionRow = Locator(`.WorkersViewWorkerRow[aria-label$="${extensionWorkerName}"]`)
  const registryRow = Locator(`.WorkersViewWorkerRow[aria-label="${registryWorkerName}"]`)
  await expect(extensionRow).toHaveCount(count)
  await expect(registryRow).toHaveCount(count)
  return workers
}

// The extension worker exists, but it is possibly still activating and the registry worker is possibly missing.
export const waitForStarted = (api: Api): Promise<readonly string[]> => waitForWorkers(api, ({ length }) => length > 0)

export const waitForRunning = (api: WaitApi): Promise<readonly string[]> => waitForWorkerCount(api, 1)

export const waitForDisposed = (api: WaitApi): Promise<readonly string[]> => waitForWorkerCount(api, 0)

// With a delay of 0 a wrong disposal was visible after less than 20 of these round trips through several workers.
export const expectStillRunning = async (api: Api, expected: readonly string[]): Promise<void> => {
  for (let i = 0; i < 100; i++) {
    const workers = await getVersionLensWorkers(api)
    if (JSON.stringify(workers) !== JSON.stringify(expected)) {
      throw new Error(`Expected the workers ${JSON.stringify(expected)} to keep running but got ${JSON.stringify(workers)}`)
    }
  }
}
