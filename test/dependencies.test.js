import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getDependencies, getDependencyAtOffset } from '../src/dependencies.js'

const uri = 'file:///project/package.json'
const text = `{
  "name": "project",
  "dependencies": {
    "library": "^1.0.0",
    "example": "npm:@sample/real@next",
    "local": "file:../local",
    "workspace-package": "workspace:*",
    "github": "owner/repository",
  },
  "devDependencies": { "@sample/other": "~2.0.0" },
  "other": { "dependencies": { "nested": "1.0.0" } }
}`

test('finds registry dependencies by key or version offset', () => {
  for (const token of ['library', '^1.0.0']) {
    assert.equal(getDependencyAtOffset(uri, text, text.indexOf(token)).registryName, 'library')
  }
  assert.equal(getDependencyAtOffset(uri, text, text.indexOf('npm:')).registryName, '@sample/real')
  assert.deepEqual(
    getDependencies(uri, text).map(({ registryName, range }) => [registryName, range]),
    [
      ['library', '^1.0.0'],
      ['@sample/real', 'next'],
      ['@sample/other', '~2.0.0'],
    ],
  )
})

test('ignores other files, non-registry entries and unrelated package properties', () => {
  assert.deepEqual(getDependencies('file:///project/settings.json', text), [])
  for (const token of ['project', 'file:..', 'workspace:', 'owner/', 'nested']) {
    assert.equal(getDependencyAtOffset(uri, text, text.indexOf(token)), undefined)
  }
})

test('resolves an update only for the dependency and specifier the hint described', async (t) => {
  const { provideCodeLenses, resolveCodeLens } = await import('../src/codeLens.js')
  t.mock.method(globalThis, 'fetch', async () => Response.json({ version: '4.1.0' }))
  const [lens] = await provideCodeLenses({ text, uri })
  assert.equal(lens.rowIndex, 3)
  assert.equal(lens.label, 'Update library to 4.1.0')
  const edit = resolveCodeLens({ text, uri }, lens.action)
  assert.equal(text.slice(edit.offset, edit.offset + edit.deleted), '"^1.0.0"')
  assert.equal(edit.inserted, '"^4.1.0"')
  assert.equal(resolveCodeLens({ text: text.replace('^1.0.0', '^1.1.0'), uri }, lens.action), undefined)
  assert.equal(resolveCodeLens({ text: text.replace('library', 'another'), uri }, lens.action), undefined)
})
