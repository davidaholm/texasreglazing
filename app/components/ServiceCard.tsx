import Link from 'next/link'

import Icon from '@/app/components/Icon'
import SanityImage from '@/app/components/SanityImage'

export type ServiceCardValue = {
  name?: string | null
  slug?: string | null
  shortDescription?: string | null
  cardImage?: {asset?: {_id?: string} | null; alt?: string | null} | null
}

export default function ServiceCard({service}: {service: ServiceCardValue}) {
  return (
    <Link
      href={`/services/${service.slug}/`}
      className="group relative flex min-h-80 flex-col justify-end overflow-hidden rounded-3xl bg-navy-900 p-6 text-white shadow-card"
    >
      {service.cardImage?.asset && (
        <SanityImage
          value={service.cardImage}
          width={600}
          height={700}
          mode="cover"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-60"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
      <div className="relative">
        <h3 className="text-2xl font-semibold text-white">{service.name}</h3>
        {service.shortDescription && (
          <p className="mt-2 text-navy-100">{service.shortDescription}</p>
        )}
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-amber-400">
          Learn more <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
