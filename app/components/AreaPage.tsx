import Link from 'next/link'

import Breadcrumbs, {type Crumb} from '@/app/components/Breadcrumbs'
import PortableText from '@/app/components/PortableText'
import QuoteBlock from '@/app/components/QuoteBlock'
import {BeforeAfterGrid, type BeforeAfterValue} from '@/app/components/BeforeAfterCard'
import ReviewCard from '@/app/components/ReviewCard'
import SanityImage from '@/app/components/SanityImage'
import type {ReviewCardValue, Settings} from '@/app/components/types'
import type {AreaTemplateQueryResult} from '@/sanity.types'
import {fillArea} from '@/sanity/lib/utils'
import type {PortableTextBlock} from 'next-sanity'

/** Replace {area} inside rich text spans. */
function fillBlocks(blocks: unknown, area: string) {
  if (!Array.isArray(blocks)) return blocks as PortableTextBlock[] | undefined
  return blocks.map((b) =>
    b?._type === 'block'
      ? {
          ...b,
          children: b.children?.map((c: {text?: string}) => ({...c, text: fillArea(c.text, area)})),
        }
      : b,
  ) as PortableTextBlock[]
}

/** Shared layout for county and town pages. Copy comes from Site Settings with {area} filled in. */
export default function AreaPage({
  area,
  crumbs,
  customIntro,
  heroImage,
  template,
  towns,
  countySlug,
  reviews,
  beforeAfters,
  settings,
}: {
  area: string
  crumbs: Crumb[]
  customIntro?: unknown
  heroImage?: {asset?: {_id?: string} | null; alt?: string | null} | null
  template: AreaTemplateQueryResult
  towns?: {_id: string; name?: string | null; slug?: string | null}[] | null
  countySlug?: string
  reviews?: ReviewCardValue[] | null
  beforeAfters?: BeforeAfterValue[] | null
  settings: Settings | null
}) {
  const image = heroImage?.asset ? heroImage : template?.areaHeroImage
  const label = `${area}, TX`
  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        {image?.asset && (
          <SanityImage
            value={image}
            width={1920}
            height={800}
            mode="cover"
            sizes="100vw"
            loading="eager"
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/85 via-navy-950/55 to-navy-950/10" />
        <div className="container py-20 sm:py-24">
          <Breadcrumbs dark items={crumbs} />
          <h1 className="mt-6 max-w-3xl text-4xl font-bold text-white sm:text-5xl">
            Local Bathtub, Tile and Sink Refinishing in {label}
          </h1>
          {template?.areaIntro && (
            <p className="mt-6 max-w-2xl text-lg text-navy-100">
              {fillArea(template.areaIntro, area)}
            </p>
          )}
          <a href="#quote" className="btn btn-primary mt-10">
            Get a Free Quote
          </a>
        </div>
      </section>

      {customIntro ? (
        <div className="container max-w-3xl py-14">
          <PortableText value={customIntro as PortableTextBlock[]} />
        </div>
      ) : null}

      {towns?.length ? (
        <section className="py-14">
          <div className="container">
            <h2 className="text-3xl font-bold">Cities and Towns</h2>
            <p className="mt-3 text-navy-600">
              Texas Reglazing is proud to service all locations in {area}, including:
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {towns.map((t) => (
                <li key={t._id}>
                  <Link
                    href={`/service-areas/${countySlug}/${t.slug}/`}
                    className="inline-block rounded-full bg-porcelain px-4 py-2 font-medium text-navy-700 ring-1 ring-navy-100 hover:bg-navy-50"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {template?.areaServices?.length ? (
        <section className="bg-porcelain py-20">
          <div className="container grid gap-6 md:grid-cols-3">
            {template.areaServices.map((s) => (
              <article
                key={s._key}
                className="overflow-hidden rounded-3xl bg-white ring-1 ring-navy-100"
              >
                {s.image?.asset && (
                  <SanityImage
                    value={{...s.image, alt: fillArea(s.image.alt, area)}}
                    width={640}
                    height={420}
                    mode="cover"
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="aspect-[3/2] w-full object-cover"
                  />
                )}
                <div className="p-6">
                  <h2 className="text-xl font-semibold">
                    {s.slug ? (
                      <Link href={`/services/${s.slug}/`} className="hover:text-navy-600">
                        {fillArea(s.heading, area)}
                      </Link>
                    ) : (
                      fillArea(s.heading, area)
                    )}
                  </h2>
                  {s.text && <p className="mt-3 text-navy-600">{fillArea(s.text, area)}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {template?.areaBody ? (
        <div className="container max-w-3xl py-16">
          <PortableText value={fillBlocks(template.areaBody, area)} />
        </div>
      ) : null}

      {beforeAfters?.length ? (
        <section className="bg-porcelain py-16">
          <div className="container">
            <h2 className="mb-8 text-3xl font-bold">Before and after in {area}</h2>
            <BeforeAfterGrid items={beforeAfters} />
          </div>
        </section>
      ) : null}

      {reviews?.length ? (
        <section className="py-16">
          <div className="container">
            <h2 className="mb-8 text-3xl font-bold">Recent work near {area}</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {reviews.map((r) => (
                <ReviewCard key={r._id} review={r} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <QuoteBlock settings={settings} />
    </>
  )
}
