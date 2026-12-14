import Link from 'next/link'

import JsonLd, {breadcrumbJsonLd} from '@/app/components/JsonLd'

export type Crumb = {name: string; path: string}

/** Visible breadcrumb trail plus BreadcrumbList structured data. */
export default function Breadcrumbs({items, dark = false}: {items: Crumb[]; dark?: boolean}) {
  const all = [{name: 'Home', path: '/'}, ...items]
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(all)} />
      <nav
        aria-label="Breadcrumb"
        className={`text-sm ${dark ? 'text-navy-300' : 'text-navy-500'}`}
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((c, i) => (
            <li key={c.path} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>/</span>}
              {i === all.length - 1 ? (
                <span aria-current="page" className={dark ? 'text-white' : 'text-navy-800'}>
                  {c.name}
                </span>
              ) : (
                <Link href={c.path} className={dark ? 'hover:text-white' : 'hover:text-navy-900'}>
                  {c.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
