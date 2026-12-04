import { testUpdate } from '../version-lens-test.js'

export const name = 'version-lens.update-scoped-alias'

export const test = testUpdate({
  name: 'alias-example',
  declared: 'npm:@sample/example@^3',
  replacement: 'npm:@sample/example@^4.0.0',
  latest: '4.0.0',
})
