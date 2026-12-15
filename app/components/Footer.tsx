import Link from 'next/link'

import Icon from '@/app/components/Icon'
import SmartLink from '@/app/components/SmartLink'
import {formatPhoneHref, type Settings} from '@/app/components/types'

export default function Footer({settings}: {settings: Settings | null}) {
  const name = settings?.businessName || 'Texas Reglazing'
  return (
    <footer className="bg-navy-950 text-navy-200">
      <div className="container grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl font-bold text-white">
            Texas <span className="text-amber-500">Reglazing</span>
          </p>
          {settings?.tagline && <p className="mt-3 max-w-md text-navy-300">{settings.tagline}</p>}
          {settings?.servingText && (
            <p className="mt-4 flex items-center gap-2 text-sm">
              <Icon name="pin" className="h-4 w-4 text-amber-500" /> Serving {settings.servingText}
            </p>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-white">Services</p>
          <ul className="mt-4 space-y-2">
            {settings?.services?.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}/`} className="hover:text-white">
                  {s.name}
                </Link>
              </li>
            ))}
            {settings?.footerLinks?.map((l) => (
              <li key={l._key}>
                <SmartLink href={l.link?.href} className="hover:text-white">
                  {l.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-white">Contact</p>
          <ul className="mt-4 space-y-3">
            {settings?.phone && (
              <li>
                <a
                  href={formatPhoneHref(settings.phone)}
                  className="flex items-center gap-2 hover:text-white"
                >
                  <Icon name="phone" className="h-4 w-4 text-amber-500" /> {settings.phone}
                </a>
              </li>
            )}
            {settings?.email && (
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2 hover:text-white"
                >
                  <Icon name="mail" className="h-4 w-4 text-amber-500" /> {settings.email}
                </a>
              </li>
            )}
            {settings?.hours?.map((h) => (
              <li key={h._key} className="text-sm">
                {(h.days ?? []).map((d) => d.slice(0, 3)).join(', ')}: {h.opens}–{h.closes}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-2 py-6 text-sm text-navy-400 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings?.legalName || name}
          </p>
          <p>
            <Link href="/warranty-information/" className="hover:text-white">
              5-year written warranty
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
