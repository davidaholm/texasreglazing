import type {Settings} from '@/app/components/types'
import {SITE_URL} from '@/sanity/lib/seo'

export default function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[]
}) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here once "<" is escaped.
      dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}
    />
  )
}

const DAY_URL = (d: string) => `https://schema.org/${d}`

/** LocalBusiness + WebSite, output on every page (the old site had these on the home page). */
export function siteJsonLd(settings: Settings | null) {
  const name = settings?.businessName || 'Texas Reglazing'
  const business: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': `${SITE_URL}/#business`,
    name,
    'legalName': settings?.legalName || undefined,
    'url': `${SITE_URL}/`,
    'telephone': settings?.phone || undefined,
    'email': settings?.email || undefined,
    'image': settings?.logo?.asset?.url || undefined,
    'address': settings?.address
      ? {
          '@type': 'PostalAddress',
          'streetAddress': settings.address.street || undefined,
          'addressLocality': settings.address.city || undefined,
          'addressRegion': settings.address.region || 'TX',
          'postalCode': settings.address.postalCode || undefined,
          'addressCountry': 'US',
        }
      : undefined,
    'geo': settings?.geo
      ? {'@type': 'GeoCoordinates', 'latitude': settings.geo.lat, 'longitude': settings.geo.lng}
      : undefined,
    'openingHoursSpecification': settings?.hours?.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      'dayOfWeek': (h.days ?? []).map(DAY_URL),
      'opens': h.opens,
      'closes': h.closes,
    })),
    'sameAs': settings?.socialLinks?.length ? settings.socialLinks : undefined,
    'areaServed': ['San Antonio, TX', 'Austin, TX'],
  }
  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    'url': `${SITE_URL}/`,
    name,
    'publisher': {'@id': `${SITE_URL}/#business`},
  }
  return [business, website]
}

export function breadcrumbJsonLd(items: {name: string; path: string}[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': items.map((it, i) => ({
      '@type': 'ListItem',
      'position': i + 1,
      'name': it.name,
      'item': `${SITE_URL}${it.path}`,
    })),
  }
}

export function faqJsonLd(faqs: {question?: string | null; answer?: string}[]) {
  const items = faqs.filter((f) => f.question && f.answer)
  if (!items.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': items.map((f) => ({
      '@type': 'Question',
      'name': f.question,
      'acceptedAnswer': {'@type': 'Answer', 'text': f.answer},
    })),
  }
}
