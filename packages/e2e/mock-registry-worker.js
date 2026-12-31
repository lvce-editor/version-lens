import { wasBlockedByConnectSrc } from './was-blocked-by-connect-src.js'

const responses = new Map([
  ['https://registry.npmjs.org/lens-example/latest', { version: '2.1.0', description: 'Mock package description' }],
  ['https://registry.npmjs.org/lens-invalid-version/latest', { version: 'invalid' }],
  ['https://registry.npmjs.org/lens-preview/latest', { version: '3.0.0-beta.1' }],
  ['https://registry.npmjs.org/%40sample%2Fexample/latest', { version: '4.0.0', description: 'Mock scoped package' }],
])
const probe = 'https://registry.npmjs.org/lens-policy-probe/latest'
const fetchFromBrowser = globalThis.fetch
const registryBlocked = await wasBlockedByConnectSrc(probe)
const externalBlocked = await wasBlockedByConnectSrc('https://example.com/')

globalThis.fetch = async (input, options) => {
  const url = String(input)
  if (new URL(url, location.href).origin !== 'https://registry.npmjs.org') {
    return fetchFromBrowser(input, options)
  }
  if (url === probe) {
    return Response.json({
      version: '1.0.0',
      description: !registryBlocked && externalBlocked ? 'Registry allowed by worker CSP' : 'Unexpected worker CSP',
    })
  }
  if (url === 'https://registry.npmjs.org/lens-network-error/latest') {
    throw new TypeError('Mock registry network error')
  }
  if (url.startsWith('https://registry.npmjs.org/lens-slow-')) {
    // Long enough to close or reopen the document while the request is pending.
    await new Promise((resolve) => setTimeout(resolve, 1500))
    return Response.json({ version: '5.0.0' })
  }
  const response = responses.get(url)
  return response ? Response.json(response) : new Response(null, { status: 404 })
}

await import('../version-lens/src/registryWorker.ts')
