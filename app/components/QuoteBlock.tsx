import Icon from '@/app/components/Icon'
import QuoteForm from '@/app/components/QuoteForm'
import {formatPhoneHref, type Settings} from '@/app/components/types'

/** The quote form with contact details beside it. Anchored at #quote. */
export default function QuoteBlock({
  settings,
  heading = 'Get a free quote',
  intro,
  headingAs = 'h2',
}: {
  settings: Settings | null
  heading?: string | null
  intro?: string | null
  headingAs?: 'h1' | 'h2'
}) {
  const H = headingAs
  return (
    <section id="quote" className="bg-porcelain py-20">
      <div className="container grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <H className="text-4xl font-bold">{heading || 'Get a free quote'}</H>
          <p className="mt-4 text-lg text-navy-600">
            {intro ||
              'Tell us about your tub, tile or sink and we’ll get back to you with a price, usually the same business day.'}
          </p>
          <ul className="mt-8 space-y-4">
            {settings?.phone && (
              <li>
                <a
                  href={formatPhoneHref(settings.phone)}
                  className="flex items-center gap-3 text-lg font-semibold text-navy-950"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500">
                    <Icon name="phone" />
                  </span>
                  {settings.phone}
                </a>
              </li>
            )}
            {settings?.email && (
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-3 text-navy-700"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white ring-1 ring-navy-100">
                    <Icon name="mail" />
                  </span>
                  {settings.email}
                </a>
              </li>
            )}
            {settings?.servingText && (
              <li className="flex items-center gap-3 text-navy-700">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white ring-1 ring-navy-100">
                  <Icon name="pin" />
                </span>
                Serving {settings.servingText}
              </li>
            )}
          </ul>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-navy-100 sm:p-8 lg:col-span-3">
          <QuoteForm
            services={(settings?.services ?? []).map((s) => s.name).filter((n): n is string => !!n)}
          />
        </div>
      </div>
    </section>
  )
}
