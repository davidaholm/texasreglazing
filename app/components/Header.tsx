import Link from 'next/link'

import Icon from '@/app/components/Icon'
import NavAutoClose from '@/app/components/NavAutoClose'
import SanityImage from '@/app/components/SanityImage'
import SmartLink from '@/app/components/SmartLink'
import {formatPhoneHref, type Settings} from '@/app/components/types'

export default function Header({settings}: {settings: Settings | null}) {
  const nav = settings?.mainNav ?? []
  const phone = settings?.phone
  const name = settings?.businessName || 'Texas Reglazing'

  return (
    <header
      data-site-header
      className="sticky top-0 z-50 border-b border-navy-100 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75"
    >
      <div className="container flex h-18 items-center justify-between gap-3 py-3">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${name} home`}>
          {settings?.logo?.asset ? (
            <SanityImage
              value={settings.logo}
              alt={name}
              height={44}
              className="h-auto w-36 sm:w-auto sm:h-9 lg:h-11"
            />
          ) : (
            <span className="font-display text-xl font-bold text-navy-950">
              Texas <span className="text-amber-600">Reglazing</span>
            </span>
          )}
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1 whitespace-nowrap text-[15px] font-medium text-navy-700">
            {nav.map((item) => (
              <li key={item._key} data-nav-item className="group relative">
                <SmartLink
                  href={item.link?.href}
                  className="flex items-center gap-1 rounded-full px-3 py-2 hover:bg-navy-50 hover:text-navy-950"
                >
                  {item.label}
                  {item.children?.length ? <Icon name="chevron" className="h-4 w-4" /> : null}
                </SmartLink>
                {item.children?.length ? (
                  <ul className="invisible absolute left-0 top-full min-w-60 translate-y-1 rounded-2xl bg-white p-2 opacity-0 shadow-card ring-1 ring-navy-100 transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-data-[closed=true]:invisible! group-data-[closed=true]:opacity-0!">
                    {item.children.map((c) => (
                      <li key={c._key}>
                        <SmartLink
                          href={c.link?.href}
                          className="block rounded-xl px-4 py-2.5 hover:bg-navy-50"
                        >
                          {c.label}
                        </SmartLink>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {phone && (
            <a
              href={formatPhoneHref(phone)}
              className="btn hidden whitespace-nowrap px-4 text-navy-900 hover:bg-navy-50 md:inline-flex"
            >
              <Icon name="phone" className="h-4 w-4" />
              {phone}
            </a>
          )}
          <Link
            href="/quote/"
            className="btn btn-primary whitespace-nowrap px-4 py-2.5 sm:px-5 sm:py-3"
          >
            Free Quote
          </Link>
          {/* Mobile menu: works without JavaScript */}
          <details className="group xl:hidden">
            <summary
              className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full hover:bg-navy-50"
              aria-label="Menu"
            >
              <Icon name="menu" className="h-6 w-6" />
            </summary>
            <div className="absolute inset-x-0 top-full max-h-[80vh] overflow-y-auto border-b border-navy-100 bg-white px-5 pb-6 shadow-card">
              <ul className="divide-y divide-navy-100">
                {nav.map((item) => (
                  <li key={item._key} className="py-2">
                    <SmartLink href={item.link?.href} className="block py-2 text-lg font-medium">
                      {item.label}
                    </SmartLink>
                    {item.children?.length ? (
                      <ul className="mb-2 ml-3 border-l border-navy-100 pl-4">
                        {item.children.map((c) => (
                          <li key={c._key}>
                            <SmartLink href={c.link?.href} className="block py-1.5 text-navy-600">
                              {c.label}
                            </SmartLink>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
              {phone && (
                <a href={formatPhoneHref(phone)} className="btn btn-dark mt-4 w-full">
                  <Icon name="phone" className="h-4 w-4" /> Call or text {phone}
                </a>
              )}
            </div>
          </details>
        </div>
      </div>
      <NavAutoClose />
    </header>
  )
}
