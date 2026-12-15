'use server'

export type QuoteState = {status: 'idle' | 'success' | 'error'; message?: string}

/** Submissions sent sooner than this after the form appeared are treated as bots. */
const MIN_FILL_MS = 3000

/** Checks a Turnstile token with Cloudflare. Skipped (passes) when TURNSTILE_SECRET_KEY isn't set. */
async function passesTurnstile(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true
  if (!token) return false
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({secret, response: token}),
    })
    const result = (await res.json()) as {'success'?: boolean; 'error-codes'?: string[]}
    if (!result.success) console.warn('Turnstile rejected a quote form', result['error-codes'])
    return Boolean(result.success)
  } catch (err) {
    // If Cloudflare can't be reached, let the request through rather than lose a customer.
    console.error('Turnstile check failed', err)
    return true
  }
}

/** "Jane Smith via Texas Reglazing <quotes@…>" from the configured From address and the visitor's name. */
function fromWithName(configured: string, name: string): string {
  const address = configured.match(/<([^>]+)>/)?.[1] ?? configured.trim()
  const safeName = name.replace(/["<>\r\n\\]/g, '').trim()
  return safeName ? `"${safeName} via Texas Reglazing" <${address}>` : configured
}

const clean = (v: FormDataEntryValue | null, max = 200) =>
  String(v ?? '')
    .trim()
    .slice(0, max)

/**
 * Sends a quote request by email through Resend (https://resend.com).
 * Needs RESEND_API_KEY and QUOTE_TO_EMAIL; QUOTE_FROM_EMAIL must be on a domain verified in Resend.
 */
export async function submitQuote(_prev: QuoteState, formData: FormData): Promise<QuoteState> {
  // Honeypot: real visitors never fill this hidden field.
  if (clean(formData.get('company'))) return {status: 'success'}

  // Time check: the form records when it appeared. Bots post within a second or two.
  const startedAt = Number(formData.get('startedAt'))
  const elapsed = Date.now() - startedAt
  if (!startedAt || elapsed < MIN_FILL_MS) {
    return {status: 'error', message: 'That was quick! Please check your details and try again.'}
  }

  // Cloudflare Turnstile, when its keys are set.
  if (!(await passesTurnstile(clean(formData.get('cf-turnstile-response'), 4096)))) {
    return {
      status: 'error',
      message: 'We couldn’t confirm you’re not a bot. Please try again, or call or text us.',
    }
  }

  const data = {
    name: clean(formData.get('name')),
    email: clean(formData.get('email')),
    phone: clean(formData.get('phone'), 40),
    town: clean(formData.get('town')),
    service: clean(formData.get('service')),
    message: clean(formData.get('message'), 3000),
  }
  if (!data.name || (!data.email && !data.phone)) {
    return {status: 'error', message: 'Please add your name and an email or phone number.'}
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return {status: 'error', message: 'That email address doesn’t look right.'}
  }

  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.QUOTE_TO_EMAIL
  if (!apiKey || !to) {
    console.error('Quote form is not configured: set RESEND_API_KEY and QUOTE_TO_EMAIL', data)
    return {
      status: 'error',
      message: 'Sorry, the form isn’t working right now. Please call or text us instead.',
    }
  }

  const text = [
    `Name: ${data.name}`,
    `Email: ${data.email || '-'}`,
    `Phone: ${data.phone || '-'}`,
    `Town: ${data.town || '-'}`,
    `Service: ${data.service || '-'}`,
    '',
    data.message || '(no message)',
  ].join('\n')

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      // The address must be on the domain verified in Resend, so the visitor's name goes in the
      // display name ("Jane Smith via Texas Reglazing") and their email in Reply-To.
      from: fromWithName(
        process.env.QUOTE_FROM_EMAIL || 'Texas Reglazing Website <quotes@texasreglazing.com>',
        data.name,
      ),
      to: to.split(',').map((s) => s.trim()),
      reply_to: data.email || undefined,
      subject: `Quote request: ${data.service || 'refinishing'} in ${data.town || 'unknown town'} (${data.name})`,
      text,
    }),
  })
  if (!res.ok) {
    console.error('Resend error', res.status, await res.text())
    return {
      status: 'error',
      message: 'Sorry, something went wrong. Please call or text us instead.',
    }
  }
  return {status: 'success'}
}
