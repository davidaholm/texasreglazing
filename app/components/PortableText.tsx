import {PortableText as PT, type PortableTextBlock, type PortableTextComponents} from 'next-sanity'
import Link from 'next/link'

import SanityImage from '@/app/components/SanityImage'

const components: PortableTextComponents = {
  types: {
    altImage: ({value}) => (
      <figure className="my-8">
        <SanityImage
          value={value}
          width={1200}
          className="w-full rounded-2xl"
          sizes="(min-width: 768px) 720px, 100vw"
        />
        {value.caption && (
          <figcaption className="mt-2 text-sm text-navy-500">{value.caption}</figcaption>
        )}
      </figure>
    ),
  },
  marks: {
    link: ({children, value}) => {
      const href: string | undefined = value?.href
      if (!href) return <>{children}</>
      if (href.startsWith('/')) return <Link href={href}>{children}</Link>
      return (
        <a
          href={href}
          {...(value?.openInNewTab ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
        >
          {children}
        </a>
      )
    },
  },
}

export default function PortableText({
  value,
  className,
}: {
  value?: unknown[] | null
  className?: string
}) {
  if (!value?.length) return null
  return (
    <div
      className={`prose prose-lg max-w-none prose-headings:font-display prose-headings:text-navy-950 prose-a:text-navy-700 prose-a:decoration-amber-500 prose-a:underline-offset-4 prose-strong:text-navy-950 ${className ?? ''}`}
    >
      <PT value={value as PortableTextBlock[]} components={components} />
    </div>
  )
}
