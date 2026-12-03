'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'

type HttpMethod = 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'GET'

type ApiResult = {
  status: number
  statusText: string
  duration: number
  body: string
  ok: boolean
}

const methods: HttpMethod[] = ['POST', 'GET', 'PUT', 'PATCH', 'DELETE']

export default function PaystackTestPage() {
  const [endpoint, setEndpoint] = useState('')
  const [method, setMethod] = useState<HttpMethod>('POST')
  const [requestBody, setRequestBody] = useState(
    JSON.stringify({
      email: 'customer@example.com',
      amount: 50000,
      currency: 'NGN',
    }, null, 2),
  )
  const [result, setResult] = useState<ApiResult | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setResult(null)

    const path = endpoint.trim()
    if (!path.startsWith('/') || path.startsWith('//')) {
      setError('Enter a same-origin API path starting with /, such as /api/payments/initialize.')
      return
    }

    let parsedBody: unknown
    if (method !== 'GET') {
      try {
        parsedBody = JSON.parse(requestBody)
      } catch {
        setError('Request body must be valid JSON.')
        return
      }
    }

    setLoading(true)
    const startedAt = performance.now()

    try {
      const response = await fetch(path, {
        method,
        headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
        body: method === 'GET' ? undefined : JSON.stringify(parsedBody),
      })
      const responseText = await response.text()
      let formattedBody = responseText || '(empty response)'

      try {
        formattedBody = JSON.stringify(JSON.parse(responseText), null, 2)
      } catch {
        // Keep non-JSON responses readable as plain text.
      }

      setResult({
        status: response.status,
        statusText: response.statusText,
        duration: Math.round(performance.now() - startedAt),
        body: formattedBody,
        ok: response.ok,
      })
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The request could not be completed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7f3] px-4 py-6 text-[#17261e] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-lg font-bold tracking-tight">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#164b37] text-xl text-[#d9f36a]">c</span>
            <span>campmart<span className="text-[#829087]">/</span>dev</span>
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#dce4da] bg-white px-3 py-1.5 text-xs font-semibold text-[#526258]">
            <span className="h-2 w-2 rounded-full bg-[#dba943]" />
            PAYMENT TOOLKIT
          </span>
        </header>

        <section className="mb-8 grid gap-6 rounded-3xl bg-[#164b37] p-7 text-white sm:p-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#c8e480]">Developer tools / Payments</p>
            <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Paystack integration tester</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#d4e2d9]">
              Send a test request to your payment endpoint and inspect the response without leaving your app.
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#c8e480]">Request scope</p>
            <p className="mt-1 text-sm font-medium">This application only</p>
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(270px,0.8fr)]">
          <section className="rounded-3xl border border-[#e4e9e1] bg-white p-6 shadow-[0_12px_35px_rgba(27,54,39,0.05)] sm:p-8">
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Configure request</h2>
                <p className="mt-1 text-sm text-[#77847a]">Point this tester at your own API route.</p>
              </div>
              <span className="rounded-lg bg-[#f0f5e8] px-2.5 py-1.5 text-[11px] font-bold tracking-wide text-[#466431]">JSON</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="endpoint" className="mb-2 block text-sm font-semibold">API endpoint</label>
                <div className="flex overflow-hidden rounded-xl border border-[#dce3db] bg-[#fbfcfa] transition focus-within:border-[#4a8365] focus-within:ring-4 focus-within:ring-[#e5f0e8]">
                  <span className="flex items-center border-r border-[#e5e9e3] px-3 text-xs font-semibold text-[#829087]">PATH</span>
                  <input
                    id="endpoint"
                    name="endpoint"
                    required
                    value={endpoint}
                    onChange={(event) => setEndpoint(event.target.value)}
                    placeholder="/api/payments/initialize"
                    className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-[#a6afa8]"
                  />
                </div>
                <p className="mt-2 text-xs text-[#879188]">Use a path on this app, beginning with /.</p>
              </div>

              <div>
                <label htmlFor="method" className="mb-2 block text-sm font-semibold">HTTP method</label>
                <select
                  id="method"
                  name="method"
                  value={method}
                  onChange={(event) => setMethod(event.target.value as HttpMethod)}
                  className="w-full rounded-xl border border-[#dce3db] bg-[#fbfcfa] px-3 py-3 text-sm outline-none focus:border-[#4a8365] focus:ring-4 focus:ring-[#e5f0e8]"
                >
                  {methods.map((httpMethod) => <option key={httpMethod}>{httpMethod}</option>)}
                </select>
              </div>

              {method !== 'GET' && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label htmlFor="requestBody" className="text-sm font-semibold">Request body</label>
                    <span className="text-xs text-[#879188]">Paystack amounts are usually in the smallest currency unit</span>
                  </div>
                  <textarea
                    id="requestBody"
                    name="requestBody"
                    value={requestBody}
                    onChange={(event) => setRequestBody(event.target.value)}
                    rows={8}
                    spellCheck={false}
                    className="w-full resize-y rounded-xl border border-[#dce3db] bg-[#f8faf7] px-4 py-3 font-mono text-[13px] leading-6 text-[#304539] outline-none focus:border-[#4a8365] focus:ring-4 focus:ring-[#e5f0e8]"
                  />
                </div>
              )}

              {error && (
                <div role="alert" className="rounded-xl border border-[#f0d2cb] bg-[#fff5f2] px-4 py-3 text-sm text-[#a8402c]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#164b37] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#103b2b] focus:outline-none focus:ring-4 focus:ring-[#d9eadf] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
              >
                {loading ? 'Sending request…' : 'Send test request'}
                {!loading && <span aria-hidden="true">→</span>}
              </button>
            </form>

            {result && (
              <section aria-live="polite" className="mt-7 overflow-hidden rounded-2xl border border-[#e1e7df]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7ebe5] bg-[#f8faf7] px-4 py-3">
                  <h3 className="text-sm font-semibold">Response</h3>
                  <div className="flex items-center gap-3 text-xs">
                    <span className={`rounded-md px-2 py-1 font-bold ${result.ok ? 'bg-[#e6f4e9] text-[#276240]' : 'bg-[#fff0e8] text-[#a24729]'}`}>
                      {result.status} {result.statusText}
                    </span>
                    <span className="text-[#78847b]">{result.duration} ms</span>
                  </div>
                </div>
                <pre className="max-h-96 overflow-auto bg-[#fbfcfa] p-4 text-xs leading-5 text-[#304539]">{result.body}</pre>
              </section>
            )}
          </section>

          <aside className="space-y-5">
            <section className="rounded-3xl border border-[#e4e9e1] bg-white p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f0f5e8] text-[#55703c]" aria-hidden="true">✓</span>
                <h2 className="font-semibold">Before you test</h2>
              </div>
              <ol className="space-y-4 text-sm leading-5 text-[#647168]">
                <li className="flex gap-3"><span className="font-semibold text-[#78934a]">01</span><span>Set your endpoint to the route that initializes a Paystack transaction.</span></li>
                <li className="flex gap-3"><span className="font-semibold text-[#78934a]">02</span><span>Adjust the sample email, amount, and currency to match your API.</span></li>
                <li className="flex gap-3"><span className="font-semibold text-[#78934a]">03</span><span>Use Paystack test credentials on the server while developing.</span></li>
              </ol>
            </section>

            <section className="rounded-3xl border border-[#eadfbe] bg-[#fffaf0] p-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#967332]">Keep it secure</p>
              <p className="text-sm leading-6 text-[#6e6249]">
                Never put your Paystack secret key in this page or send it from the browser. Your server endpoint should make the Paystack API call and return a safe response.
              </p>
            </section>

            <p className="px-1 text-xs leading-5 text-[#879188]">
              Requests stay on this app&apos;s origin. This page does not call Paystack directly or verify transactions on its own.
            </p>
          </aside>
        </div>

        <footer className="mt-10 border-t border-[#e2e8e0] pt-5 text-xs text-[#879188]">
          CampMart developer tools <span className="mx-1.5">·</span> Payment request inspector
        </footer>
      </div>
    </main>
  )
}
12345678