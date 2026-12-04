import { afterEach, expect, jest, test } from '@jest/globals'
const getLatestVersion = jest.fn()
jest.unstable_mockModule('../src/registryClient.ts', () => ({ getLatestVersion }))
const { provideCodeLenses, resolveCodeLens } = await import('../src/codeLens.ts')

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
  getLatestVersion.mockResolvedValue({ version: '4.1.0' })

  const [lens] = await provideCodeLenses({ text, uri })
  expect(lens).toMatchObject({ rowIndex: 3, label: 'Update library to 4.1.0' })
  const edit = resolveCodeLens({ text, uri }, lens.action)
  expect(text.slice(edit.offset, edit.offset + edit.deleted)).toBe('"^1.0.0"')
  expect(edit.inserted).toBe('"^4.1.0"')
  expect(resolveCodeLens({ text: text.replace('^1.0.0', '^1.1.0'), uri }, lens.action)).toBeUndefined()
  expect(resolveCodeLens({ text: text.replace('library', 'another'), uri }, lens.action)).toBeUndefined()
})

test.each([
  ['alias', 'npm:@sample/real@~1.0.0', '"npm:@sample/real@~3.0.0"'],
  ['exact', '1.0.0', '"3.0.0"'],
  ['compound', '^1.0.0 || ^2.0.0', '"3.0.0"'],
])('resolves an update for a %s specifier', async (name, specifier, inserted) => {
  getLatestVersion.mockResolvedValue({ version: '3.0.0' })
  const text = JSON.stringify({ dependencies: { [name]: specifier } })
  const [lens] = await provideCodeLenses({ text, uri })

  expect(lens).toMatchObject({ rowIndex: 0, label: `Update ${name} to 3.0.0` })
  expect(resolveCodeLens({ text, uri }, lens.action)?.inserted).toBe(inserted)
})

test.each([
  ['in-range', '^3.0.0', '3.1.0'],
  ['downgrade', '^4.0.0', '3.0.0'],
  ['prerelease', '^1.0.0', '3.0.0-beta.1'],
  ['tag', 'next', '3.0.0'],
])('shows the latest version without an update for %s', async (name, specifier, latest) => {
  getLatestVersion.mockResolvedValue({ version: latest })
  const text = JSON.stringify({ dependencies: { [name]: specifier } })

  await expect(provideCodeLenses({ text, uri })).resolves.toEqual([{ rowIndex: 0, label: `${name}: latest ${latest}` }])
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
  let finishFirstRequest
  getLatestVersion.mockImplementation((name) => {
    if (name === 'first') {
      return new Promise((resolve) => {
        finishFirstRequest = resolve
      })
    }
    return Promise.resolve(name === 'missing' ? undefined : { version: '2.0.0' })
  })
  const text = JSON.stringify({ dependencies: { first: '1.0.0', missing: '1.0.0', last: '1.0.0' } }, null, 2)
  const lenses = provideCodeLenses({ text, uri })
  finishFirstRequest({ version: '2.0.0' })

  await expect(lenses).resolves.toMatchObject([
    { rowIndex: 2, label: 'Update first to 2.0.0' },
    { rowIndex: 4, label: 'Update last to 2.0.0' },
  ])
})
