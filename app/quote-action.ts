'use server'

export type QuoteState = {status: 'idle' | 'success' | 'error'; message?: string}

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
      from: process.env.QUOTE_FROM_EMAIL || 'Texas Reglazing Website <quotes@texasreglazing.com>',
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
