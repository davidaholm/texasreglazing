import Link from 'next/link'

import FaqList from '@/app/components/FaqList'
import Icon from '@/app/components/Icon'
import PortableText from '@/app/components/PortableText'
import QuoteBlock from '@/app/components/QuoteBlock'
import ReviewCard from '@/app/components/ReviewCard'
import SanityImage from '@/app/components/SanityImage'
import ServiceCard from '@/app/components/ServiceCard'
import {Buttons} from '@/app/components/SmartLink'
import Stars from '@/app/components/Stars'
import type {Section, SectionOf, Settings} from '@/app/components/types'

type Ctx = {settings: Settings | null; isFirst: boolean}

function SectionHeading({
  heading,
  intro,
  center = true,
}: {
  heading?: string | null
  intro?: string | null
  center?: boolean
}) {
  if (!heading && !intro) return null
  return (
    <div className={`mb-12 max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      {heading && <h2 className="text-3xl font-bold sm:text-4xl">{heading}</h2>}
      {intro && <p className="mt-4 text-lg text-navy-600">{intro}</p>}
    </div>
  )
}

function Hero({s, ctx}: {s: SectionOf<'heroSection'>; ctx: Ctx}) {
  const H = ctx.isFirst ? 'h1' : 'h2'
  const rating = ctx.settings?.rating ?? ctx.settings?.reviewStats?.average
  const count = ctx.settings?.reviewStats?.count
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      {s.image?.asset && (
        <SanityImage
          value={s.image}
          width={1920}
          height={1000}
          mode="cover"
          sizes="100vw"
          fetchPriority="high"
          loading="eager"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/85 via-navy-950/55 to-navy-950/10" />
      <div className="container py-24 sm:py-32 lg:py-40">
        <div className="max-w-2xl">
          {s.eyebrow && (
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-amber-400">
              {s.eyebrow}
            </p>
          )}
          <H className="text-4xl font-bold text-white sm:text-5xl lg:text-6xl">{s.heading}</H>
          {s.intro && <p className="mt-6 text-lg text-navy-100 sm:text-xl">{s.intro}</p>}
          <div className="mt-10">
            <Buttons buttons={s.buttons} dark />
          </div>
          {rating && count ? (
            <Link
              href="/reviews/"
              className="mt-10 inline-flex items-center gap-3 text-sm text-navy-100 hover:text-white"
            >
              <Stars rating={rating} className="h-5 w-5" />
              <span>
                <strong className="text-white">{Number(rating).toFixed(2)}</strong> from {count}{' '}
                customer reviews
              </span>
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function ServiceCards({s}: {s: SectionOf<'serviceCardsSection'>}) {
  return (
    <section className="py-20">
      <div className="container">
        <SectionHeading heading={s.heading} intro={s.intro} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {s.services?.map((svc) => (
            <ServiceCard key={svc.slug} service={svc} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Features({s}: {s: SectionOf<'featuresSection'>}) {
  return (
    <section className="bg-porcelain py-20">
      <div className="container">
        <SectionHeading heading={s.heading} intro={s.intro} />
        <div className="grid gap-6 md:grid-cols-3">
          {s.items?.map((f) => (
            <div key={f._key} className="rounded-3xl bg-white p-8 ring-1 ring-navy-100">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600">
                <Icon name={f.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-6 text-xl font-semibold">{f.title}</h3>
              {f.text && <p className="mt-3 text-navy-600">{f.text}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function RichText({s}: {s: SectionOf<'richTextSection'>}) {
  return (
    <section className="py-16">
      <div className="container max-w-3xl">
        {s.heading && <h2 className="mb-6 text-3xl font-bold">{s.heading}</h2>}
        <PortableText value={s.body} />
      </div>
    </section>
  )
}

function Gallery({s}: {s: SectionOf<'gallerySection'>}) {
  return (
    <section className="py-20">
      <div className="container">
        <SectionHeading heading={s.heading} intro={s.intro} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {s.items?.map((item) =>
            item._type === 'beforeAfter' ? (
              <figure
                key={item._key}
                className="overflow-hidden rounded-3xl bg-white ring-1 ring-navy-100"
              >
                <div className="grid grid-cols-2">
                  {[
                    ['Before', item.before],
                    ['After', item.after],
                  ].map(([label, img]) => (
                    <div key={label as string} className="relative aspect-[3/4] bg-navy-50">
                      {img && typeof img === 'object' && img.asset ? (
                        <SanityImage
                          value={img}
                          width={400}
                          height={530}
                          mode="cover"
                          sizes="(min-width: 1024px) 16vw, 50vw"
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                      <span className="absolute left-3 top-3 rounded-full bg-navy-950/80 px-3 py-1 text-xs font-semibold text-white">
                        {label as string}
                      </span>
                    </div>
                  ))}
                </div>
                {item.caption && (
                  <figcaption className="p-4 text-sm text-navy-600">{item.caption}</figcaption>
                )}
              </figure>
            ) : (
              <figure key={item._key} className="overflow-hidden rounded-3xl bg-navy-50">
                <SanityImage
                  value={item}
                  width={800}
                  height={600}
                  mode="cover"
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[4/3] h-full w-full object-cover"
                />
                {item.caption && (
                  <figcaption className="p-4 text-sm text-navy-600">{item.caption}</figcaption>
                )}
              </figure>
            ),
          )}
        </div>
      </div>
    </section>
  )
}

function Testimonials({s}: {s: SectionOf<'testimonialsSection'>}) {
  return (
    <section className="bg-navy-950 py-20 text-white">
      <div className="container">
        {s.heading && (
          <h2 className="mb-12 text-center text-3xl font-bold text-white sm:text-4xl">
            {s.heading}
          </h2>
        )}
        {s.quotes?.length ? (
          <div className="mb-10 grid gap-6 md:grid-cols-3">
            {s.quotes.map((q) => (
              <figure key={q._key} className="rounded-3xl bg-white/5 p-8 ring-1 ring-white/10">
                <Stars />
                <blockquote className="mt-4 text-lg text-navy-100">“{q.text}”</blockquote>
                {q.name && (
                  <figcaption className="mt-6 font-semibold text-amber-400">{q.name}</figcaption>
                )}
              </figure>
            ))}
          </div>
        ) : null}
        {s.reviews?.length ? (
          <div className="grid gap-6 md:grid-cols-3">
            {s.reviews.slice(0, 3).map((r) => (
              <ReviewCard key={r._id} review={r} />
            ))}
          </div>
        ) : null}
        <div className="mt-10 text-center">
          <Link href="/reviews/" className="btn btn-secondary">
            Read all reviews
          </Link>
        </div>
      </div>
    </section>
  )
}

function ReviewGrid({s, ctx}: {s: SectionOf<'reviewGridSection'>; ctx: Ctx}) {
  const reviews = s.limit ? s.reviews?.slice(0, s.limit) : s.reviews
  const avg = ctx.settings?.rating ?? ctx.settings?.reviewStats?.average
  return (
    <section className="py-20">
      <div className="container">
        <SectionHeading heading={s.heading} intro={s.intro} />
        {s.showRating && avg ? (
          <div className="mx-auto mb-12 flex max-w-md flex-col items-center rounded-3xl bg-porcelain p-8 text-center">
            <p className="font-display text-5xl font-bold">{Number(avg).toFixed(2)}</p>
            <Stars rating={avg} className="mt-2 h-6 w-6" />
            <p className="mt-2 text-navy-600">
              Customer rating: {Number(avg).toFixed(2)} out of 5 stars from {s.reviews?.length ?? 0}{' '}
              reviews
            </p>
          </div>
        ) : null}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reviews?.map((r) => (
            <ReviewCard key={r._id} review={r} headingLevel={s.heading ? 'h3' : 'h2'} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Faq({s}: {s: SectionOf<'faqSection'>}) {
  return (
    <section className="py-20">
      <div className="container max-w-3xl">
        <SectionHeading heading={s.heading} intro={s.intro} />
        <FaqList items={s.items} />
      </div>
    </section>
  )
}

function ServiceAreas({s}: {s: SectionOf<'serviceAreaSection'>}) {
  return (
    <section className="py-20">
      <div className="container">
        <SectionHeading heading={s.heading} intro={s.intro} />
        <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
          {s.counties?.map((c) => (
            <div key={c._id} className="mb-6 break-inside-avoid rounded-3xl bg-porcelain p-6">
              <h3 className="text-xl font-semibold">
                <Link href={`/service-areas/${c.slug}/`} className="hover:text-navy-600">
                  {c.name}
                </Link>
              </h3>
              {s.showTowns && c.towns?.length ? (
                <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-navy-600">
                  {c.towns.map((t) => (
                    <li key={t._id}>
                      <Link
                        href={`/service-areas/${c.slug}/${t.slug}/`}
                        className="hover:text-navy-950 hover:underline"
                      >
                        {t.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Cta({s}: {s: SectionOf<'ctaSection'>}) {
  return (
    <section className="py-16">
      <div className="container">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-amber-500 p-10 sm:p-14 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            {s.heading && <h2 className="text-3xl font-bold">{s.heading}</h2>}
            {s.intro && <p className="mt-3 text-lg text-navy-900">{s.intro}</p>}
          </div>
          <Buttons buttons={s.buttons?.map((b) => ({...b, style: 'secondary'}))} />
        </div>
      </div>
    </section>
  )
}

export default function Sections({
  sections,
  settings,
}: {
  sections?: Section[] | null
  settings: Settings | null
}) {
  if (!sections?.length) return null
  return (
    <>
      {sections.map((s, i) => {
        const ctx = {settings, isFirst: i === 0}
        switch (s._type) {
          case 'heroSection':
            return <Hero key={s._key} s={s} ctx={ctx} />
          case 'serviceCardsSection':
            return <ServiceCards key={s._key} s={s} />
          case 'featuresSection':
            return <Features key={s._key} s={s} />
          case 'richTextSection':
            return <RichText key={s._key} s={s} />
          case 'gallerySection':
            return <Gallery key={s._key} s={s} />
          case 'testimonialsSection':
            return <Testimonials key={s._key} s={s} />
          case 'reviewGridSection':
            return <ReviewGrid key={s._key} s={s} ctx={ctx} />
          case 'faqSection':
            return <Faq key={s._key} s={s} />
          case 'serviceAreaSection':
            return <ServiceAreas key={s._key} s={s} />
          case 'ctaSection':
            return <Cta key={s._key} s={s} />
          case 'quoteFormSection':
            return (
              <QuoteBlock
                key={s._key}
                settings={settings}
                heading={s.heading}
                intro={s.intro}
                headingAs={i === 0 ? 'h1' : 'h2'}
              />
            )
          default:
            return null
        }
      })}
    </>
  )
}
