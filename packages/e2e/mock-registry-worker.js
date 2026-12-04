import { wasBlockedByConnectSrc } from './was-blocked-by-connect-src.js'

const responses = new Map([
  ['https://registry.npmjs.org/lens-example/latest', { version: '2.1.0', description: 'Mock package description' }],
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
  const response = responses.get(url)
  return response ? Response.json(response) : new Response(null, { status: 404 })
}

await import('../version-lens/src/registryWorker.ts')
