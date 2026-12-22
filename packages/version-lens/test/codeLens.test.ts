import { afterEach, expect, jest, test } from '@jest/globals'
import type { LatestVersion } from '../src/parts/LatestVersion/LatestVersion.ts'

const getLatestVersion = jest.fn<(name: string) => Promise<LatestVersion | undefined>>()
// Mock the worker client so the code lens tests run without an extension host or registry access.
// eslint-disable-next-line jest/no-restricted-jest-methods
jest.unstable_mockModule('../src/parts/RegistryClient/RegistryClient.ts', () => ({ getLatestVersion }))
const { provideCodeLenses } = await import('../src/parts/ProvideCodeLenses/ProvideCodeLenses.ts')
const { resolveCodeLens } = await import('../src/parts/ResolveCodeLens/ResolveCodeLens.ts')

const uri = 'file:///project/package.json'

afterEach(() => {
  getLatestVersion.mockReset()
})

test('resolves an update only for the dependency and specifier the hint described', async () => {
  const text = `{
  "name": "project",
  "dependencies": {
    "library": "^1.0.0"
  }
}`
  getLatestVersion.mockResolvedValue({ description: '', version: '4.1.0' })

  const [lens] = await provideCodeLenses({ text, uri })
  expect(lens).toMatchObject({ label: 'Update library to 4.1.0', rowIndex: 3 })
  const { action } = lens
  if (action === undefined) {
    throw new Error('Expected the code lens to provide an update action')
  }
  const edit = resolveCodeLens({ text, uri }, action)
  expect(edit && text.slice(edit.offset, edit.offset + edit.deleted)).toBe('"^1.0.0"')
  expect(edit?.inserted).toBe('"^4.1.0"')
  expect(resolveCodeLens({ text: text.replace('^1.0.0', '^1.1.0'), uri }, action)).toBeUndefined()
  expect(resolveCodeLens({ text: text.replace('library', 'another'), uri }, action)).toBeUndefined()
})

test.each([
  ['alias', 'npm:@sample/real@~1.0.0', '"npm:@sample/real@~3.0.0"'],
  ['exact', '1.0.0', '"3.0.0"'],
  ['compound', '^1.0.0 || ^2.0.0', '"3.0.0"'],
])('resolves an update for a %s specifier', async (name, specifier, inserted) => {
  getLatestVersion.mockResolvedValue({ description: '', version: '3.0.0' })
  const text = JSON.stringify({ dependencies: { [name]: specifier } })
  const [lens] = await provideCodeLenses({ text, uri })

  expect(lens).toMatchObject({ label: `Update ${name} to 3.0.0`, rowIndex: 0 })
  const { action } = lens
  if (action === undefined) {
    throw new Error('Expected the code lens to provide an update action')
  }
  expect(resolveCodeLens({ text, uri }, action)?.inserted).toBe(inserted)
})

test.each([
  ['in-range', '^3.0.0', '3.1.0'],
  ['downgrade', '^4.0.0', '3.0.0'],
  ['prerelease', '^1.0.0', '3.0.0-beta.1'],
  ['tag', 'next', '3.0.0'],
])('shows the latest version without an update for %s', async (name, specifier, latest) => {
  getLatestVersion.mockResolvedValue({ description: '', version: latest })
  const text = JSON.stringify({ dependencies: { [name]: specifier } })

  await expect(provideCodeLenses({ text, uri })).resolves.toStrictEqual([{ label: `${name}: latest ${latest}`, rowIndex: 0 }])
})

test('rejects actions that no longer describe a valid update', () => {
  const text = '{"dependencies":{"library":"^1.0.0"}}'
  const offset = text.indexOf('"library"')

  for (const version of [null, 'invalid', '1.1.0']) {
    const action = JSON.stringify([offset, 'library', '^1.0.0', version])
    expect(resolveCodeLens({ text, uri }, action)).toBeUndefined()
  }
})

test('keeps document order when requests finish out of order and skips unavailable versions', async () => {
  const { promise: firstRequest, resolve: finishFirstRequest } = Promise.withResolvers<{
    description: string
    version: string
  }>()
  getLatestVersion.mockImplementation((name: unknown) => {
    if (name === 'first') {
      return firstRequest
    }
    return Promise.resolve(name === 'missing' ? undefined : { description: '', version: '2.0.0' })
  })
  const text = `{
  "dependencies": {
    "first": "1.0.0",
    "missing": "1.0.0",
    "last": "1.0.0"
  }
}`
  const lenses = provideCodeLenses({ text, uri })
  finishFirstRequest({ description: '', version: '2.0.0' })

  await expect(lenses).resolves.toMatchObject([
    { label: 'Update first to 2.0.0', rowIndex: 2 },
    { label: 'Update last to 2.0.0', rowIndex: 4 },
  ])
})
