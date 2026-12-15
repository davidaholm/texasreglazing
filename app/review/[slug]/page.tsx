import type {ReviewQueryResult} from '@/sanity.types'
import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'

import Breadcrumbs from '@/app/components/Breadcrumbs'
import JsonLd from '@/app/components/JsonLd'
import PortableText from '@/app/components/PortableText'
import QuoteBlock from '@/app/components/QuoteBlock'
import SanityImage from '@/app/components/SanityImage'
import Stars from '@/app/components/Stars'
import {buildClient, fetchQuery, getSettings} from '@/sanity/lib/fetch'
import {reviewQuery, reviewSlugsQuery} from '@/sanity/lib/queries'
import {buildMetadata, SITE_URL} from '@/sanity/lib/seo'

type Props = {params: Promise<{slug: string}>}

export async function generateStaticParams() {
  return buildClient.fetch(reviewSlugsQuery)
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params
  const [review, settings] = await Promise.all([
    fetchQuery<ReviewQueryResult>(reviewQuery, {slug}, false),
    getSettings(false),
  ])
  if (!review) return {}
  return buildMetadata({
    path: `/review/${slug}/`,
    seo: review.seo,
    title: review.title,
    description: review.quote,
    settings,
  })
}

const fmt = (d?: string | null) =>
  d
    ? new Date(`${d}T12:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null

export default async function ReviewPage({params}: Props) {
  const {slug} = await params
  const [review, settings] = await Promise.all([
    fetchQuery<ReviewQueryResult>(reviewQuery, {slug}),
    getSettings(),
  ])
  if (!review) notFound()

  const [first, ...rest] = review.photos ?? []

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Review',
          'name': review.title,
          'reviewBody': review.quote,
          'datePublished': review.reviewDate,
          'author': {'@type': 'Person', 'name': review.customerName || 'Customer'},
          'reviewRating': {'@type': 'Rating', 'ratingValue': review.rating, 'bestRating': 5},
          'itemReviewed': {'@id': `${SITE_URL}/#business`},
        }}
      />
      <div className="container py-12">
        <Breadcrumbs
          items={[
            {name: 'Reviews', path: '/reviews/'},
            {name: review.title ?? '', path: `/review/${slug}/`},
          ]}
        />
        <div className="mt-8 grid gap-12 lg:grid-cols-2">
          <div className="space-y-4">
            {first?.asset && (
              <SanityImage
                value={first}
                width={1000}
                sizes="(min-width: 1024px) 50vw, 100vw"
                loading="eager"
                fetchPriority="high"
                className="w-full rounded-3xl"
              />
            )}
            {rest.length ? (
              <div className="grid grid-cols-2 gap-4">
                {rest.map((p) => (
                  <SanityImage
                    key={p._key}
                    value={p}
                    width={500}
                    sizes="25vw"
                    className="w-full rounded-2xl"
                  />
                ))}
              </div>
            ) : null}
          </div>
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">{review.title}</h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-navy-600">
              <Stars rating={review.rating} className="h-5 w-5" />
              <span>({review.rating}/5)</span>
              {review.source && <span>via {review.source}</span>}
            </div>
            <figure className="mt-8 rounded-3xl bg-porcelain p-8">
              <blockquote className="text-xl leading-relaxed text-navy-800">
                “{review.quote}”
              </blockquote>
              <figcaption className="mt-6 text-sm font-medium text-navy-500">
                {[fmt(review.reviewDate), review.customerName, review.cityName]
                  .filter(Boolean)
                  .join(' · ')}
              </figcaption>
            </figure>
            <PortableText value={review.body} className="mt-8" />
            <div className="mt-8 flex flex-wrap gap-2">
              {review.services?.map((s) => (
                <Link
                  key={s.slug}
                  href={`/services/${s.slug}/`}
                  className="rounded-full bg-navy-50 px-4 py-2 text-sm font-medium text-navy-700 hover:bg-navy-100"
                >
                  {s.name}
                </Link>
              ))}
              {review.town && (
                <Link
                  href={`/service-areas/${review.town.county}/${review.town.slug}/`}
                  className="rounded-full bg-navy-50 px-4 py-2 text-sm font-medium text-navy-700 hover:bg-navy-100"
                >
                  More in {review.town.name}
                </Link>
              )}
              {!review.town && review.county?.slug && (
                <Link
                  href={`/service-areas/${review.county.slug}/`}
                  className="rounded-full bg-navy-50 px-4 py-2 text-sm font-medium text-navy-700 hover:bg-navy-100"
                >
                  More in {review.county.name}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
      <QuoteBlock settings={settings} />
    </>
  )
}
