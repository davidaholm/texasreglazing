import Link from 'next/link'

import type {ButtonValue} from '@/app/components/types'

export default function SmartLink({
  href,
  newTab,
  className,
  children,
}: {
  href?: string | null
  newTab?: boolean | null
  className?: string
  children: React.ReactNode
}) {
  if (!href) return <span className={className}>{children}</span>
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <a
      href={href}
      className={className}
      {...(newTab ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
    >
      {children}
    </a>
  )
}

export function Buttons({buttons, dark = false}: {buttons?: ButtonValue[] | null; dark?: boolean}) {
  if (!buttons?.length) return null
  return (
    <div className="flex flex-wrap gap-3">
      {buttons.map((b, i) => (
        <SmartLink
          key={b._key ?? i}
          href={b.link?.href}
          newTab={b.link?.openInNewTab}
          className={`btn ${b.style === 'secondary' ? (dark ? 'btn-secondary' : 'btn-dark') : 'btn-primary'}`}
        >
          {b.label}
        </SmartLink>
      ))}
    </div>
  )
}
