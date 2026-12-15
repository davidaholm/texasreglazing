'use client'

import Script from 'next/script'
import {startTransition, useActionState, useEffect, useRef, useState} from 'react'

import {submitQuote, type QuoteState} from '@/app/quote-action'

const field =
  'w-full rounded-xl border-0 bg-white px-4 py-3 text-navy-950 ring-1 ring-navy-200 placeholder:text-navy-400 focus:ring-2 focus:ring-amber-500 focus:outline-none'

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

/** Cloudflare Turnstile widget. It adds a hidden cf-turnstile-response field to the form. */
function TurnstileWidget({resetKey}: {resetKey: unknown}) {
  const ref = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !ref.current) return
    if (!window.turnstile) return
    widgetId.current = window.turnstile.render(ref.current, {
      sitekey: TURNSTILE_SITE_KEY,
      action: 'quote',
      size: 'flexible',
    })
    return () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current)
      widgetId.current = null
    }
  }, [loaded])

  // Tokens work once, so get a fresh one after each failed submit.
  useEffect(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current)
  }, [resetKey])

  if (!TURNSTILE_SITE_KEY) return null
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setLoaded(true)}
      />
      <div ref={ref} className="sm:col-span-2" />
    </>
  )
}

export default function QuoteForm({services}: {services: string[]}) {
  const [state, action, pending] = useActionState<QuoteState, FormData>(submitQuote, {
    status: 'idle',
  })
  // When the form appeared, for the server's "too fast to be a person" check.
  const startedAt = useRef(0)
  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  // Submitting through onSubmit (not the action prop) keeps what the visitor typed if there's an error.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set('startedAt', String(startedAt.current))
    startTransition(() => action(formData))
  }

  if (state.status === 'success') {
    return (
      <div className="rounded-3xl bg-white p-8 text-center ring-1 ring-navy-100" role="status">
        <p className="font-display text-2xl font-semibold text-navy-950">
          Thanks! We got your request.
        </p>
        <p className="mt-2 text-navy-600">
          We’ll get back to you shortly, usually the same business day.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="sm:col-span-1">
        <span className="mb-1.5 block text-sm font-medium text-navy-700">Your name</span>
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label>
        <span className="mb-1.5 block text-sm font-medium text-navy-700">Phone number</span>
        <input name="phone" type="tel" autoComplete="tel" className={field} />
      </label>
      <label>
        <span className="mb-1.5 block text-sm font-medium text-navy-700">Email</span>
        <input name="email" type="email" autoComplete="email" className={field} />
      </label>
      <label>
        <span className="mb-1.5 block text-sm font-medium text-navy-700">Town</span>
        <input
          name="town"
          autoComplete="address-level2"
          placeholder="e.g. New Braunfels"
          className={field}
        />
      </label>
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-sm font-medium text-navy-700">
          What needs refinishing?
        </span>
        <select name="service" className={field} defaultValue="">
          <option value="" disabled>
            Choose a service
          </option>
          {services.map((s) => (
            <option key={s}>{s}</option>
          ))}
          <option>Something else</option>
        </select>
      </label>
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-sm font-medium text-navy-700">Details (optional)</span>
        <textarea
          name="message"
          rows={4}
          placeholder="Color, size, condition, timing…"
          className={field}
        />
      </label>
      <TurnstileWidget resetKey={state} />
      {/* Honeypot, hidden from people */}
      <label className="hidden" aria-hidden>
        Company <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      {state.status === 'error' && (
        <p className="text-sm font-medium text-red-700 sm:col-span-2" role="alert">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary sm:col-span-2 disabled:opacity-60"
      >
        {pending ? 'Sending…' : 'Get my free quote'}
      </button>
    </form>
  )
}
