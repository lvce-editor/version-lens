export const wasBlockedByConnectSrc = async (url) => {
  const { promise, resolve } = Promise.withResolvers()
  const onViolation = (event) => {
    if (event.effectiveDirective === 'connect-src') {
      resolve(true)
    }
  }
  globalThis.addEventListener('securitypolicyviolation', onViolation)
  const timeout = setTimeout(resolve, 1000, false)
  try {
    await fetch(url, { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(1000) }).catch(
      () => undefined,
    )
    return await promise
  } finally {
    clearTimeout(timeout)
    globalThis.removeEventListener('securitypolicyviolation', onViolation)
  }
}
