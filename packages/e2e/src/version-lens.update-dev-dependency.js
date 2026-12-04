import { testUpdate } from '../version-lens-test.js'

export const name = 'version-lens.update-dev-dependency'

export const test = testUpdate({ section: 'devDependencies', declared: '^1.0.0', replacement: '^2.1.0' })
