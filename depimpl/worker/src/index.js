function jsonError(message, status) {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}

export default {
  async fetch(request, env) {
    if (!env.BACKEND_ORIGIN) return jsonError('BACKEND_ORIGIN is not configured', 500)

    const incoming = new URL(request.url)
    const upstream = new URL(env.BACKEND_ORIGIN)
    upstream.pathname = incoming.pathname
    upstream.search = incoming.search

    const headers = new Headers(request.headers)
    headers.set('x-forwarded-host', incoming.host)
    headers.set('x-forwarded-proto', incoming.protocol.replace(':', ''))

    return fetch(new Request(upstream, {
      method: request.method,
      headers,
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
      redirect: 'manual',
    }))
  },
}
