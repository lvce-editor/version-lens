const fetchFromBrowser = globalThis.fetch
const responses = new Map([
  ['https://registry.npmjs.org/lens-example/latest', { version: '2.1.0', description: 'Mock package description' }],
  ['https://registry.npmjs.org/lens-invalid-version/latest', { version: 'invalid' }],
  ['https://registry.npmjs.org/lens-preview/latest', { version: '3.0.0-beta.1' }],
  ['https://registry.npmjs.org/%40sample%2Fexample/latest', { version: '4.0.0', description: 'Mock scoped package' }],
])

globalThis.fetch = async (input, options) => {
  const url = String(input)
  if (new URL(url, location.href).origin !== 'https://registry.npmjs.org') {
    return fetchFromBrowser(input, options)
  }
  if (url === 'https://registry.npmjs.org/lens-policy-probe/latest') {
    // This same-directory asset would be accessible with the host's default connect-src.
    const asset = new URL('policy-probe.txt', location.href)
    const violation = new Promise((resolve) => {
      globalThis.addEventListener(
        'securitypolicyviolation',
        (event) => resolve(event.effectiveDirective === 'connect-src'),
        { once: true },
      )
      setTimeout(resolve, 500, false)
    })
    await fetchFromBrowser(asset).catch(() => undefined)
    return Response.json({
      version: '1.0.0',
      description: (await violation) ? 'Asset blocked by worker CSP' : 'No worker CSP violation',
    })
  }
  if (url === 'https://registry.npmjs.org/lens-network-error/latest') {
    throw new TypeError('Mock registry network error')
  }
  const response = responses.get(url)
  return response ? Response.json(response) : new Response(null, { status: 404 })
}

await import('../version-lens/src/main.ts')
