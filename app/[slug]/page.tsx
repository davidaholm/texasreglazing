import type {Metadata} from 'next'
import {notFound} from 'next/navigation'

import {BeforeAfterGrid} from '@/app/components/BeforeAfterCard'
import Breadcrumbs from '@/app/components/Breadcrumbs'
import FaqList from '@/app/components/FaqList'
import PortableText from '@/app/components/PortableText'
import QuoteBlock from '@/app/components/QuoteBlock'
import ReviewCard from '@/app/components/ReviewCard'
import SanityImage from '@/app/components/SanityImage'
import Sections from '@/app/components/Sections'
import ServiceCard from '@/app/components/ServiceCard'
import {formatPhoneHref} from '@/app/components/types'
import type {PageQueryResult, ServiceQueryResult} from '@/sanity.types'
import {buildClient, getSettings} from '@/sanity/lib/fetch'
import {sanityFetch} from '@/sanity/lib/live'
import {pageQuery, rootSlugsQuery, serviceQuery} from '@/sanity/lib/queries'
import {buildMetadata} from '@/sanity/lib/seo'

type Props = {params: Promise<{slug: string}>}

/** Pages and services share the root: /about-us/, /bathtub-refinishing/ … */
export async function generateStaticParams() {
  return buildClient.fetch(rootSlugsQuery)
}

async function load(slug: string, stega = true) {
  const [{data: page}, {data: service}] = stega
    ? await Promise.all([
        sanityFetch({query: pageQuery, params: {slug}}),
        sanityFetch({query: serviceQuery, params: {slug}}),
      ])
    : await Promise.all([
        sanityFetch({query: pageQuery, params: {slug}, stega: false}),
        sanityFetch({query: serviceQuery, params: {slug}, stega: false}),
      ])
  // Large queries can exceed TypeScript's literal-type inference, so name the result types explicitly.
  return {page: page as PageQueryResult, service: service as ServiceQueryResult}
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params
  const [{page, service}, settings] = await Promise.all([load(slug, false), getSettings(false)])
  const doc = page ?? service
  if (!doc) return {}
  return buildMetadata({
    path: `/${slug}/`,
    seo: doc.seo,
    title: page?.title ?? service?.name,
    description: service?.intro,
    settings,
  })
}

export default async function RootSlugPage({params}: Props) {
  const {slug} = await params
  const [{page, service}, settings] = await Promise.all([load(slug), getSettings()])

  if (page) {
    const firstIsHeading =
      page.sections?.[0]?._type === 'heroSection' ||
      page.sections?.[0]?._type === 'quoteFormSection'
    return (
      <>
        {!firstIsHeading && (
          <div className="bg-porcelain">
            <div className="container py-14">
              <Breadcrumbs items={[{name: page.title ?? '', path: `/${slug}/`}]} />
              <h1 className="mt-4 text-4xl font-bold sm:text-5xl">{page.title}</h1>
            </div>
          </div>
        )}
        {firstIsHeading && <BreadcrumbsOnly name={page.title ?? ''} slug={slug} />}
        <Sections sections={page.sections} settings={settings} />
      </>
    )
  }

  if (!service) notFound()

  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        {service.heroImage?.asset && (
          <SanityImage
            value={service.heroImage}
            width={1920}
            height={900}
            mode="cover"
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/85 via-navy-950/55 to-navy-950/10" />
        <div className="container py-20 sm:py-28">
          <Breadcrumbs
            dark
            items={[
              {name: 'Services', path: '/services/'},
              {name: service.name ?? '', path: `/${slug}/`},
            ]}
          />
          <h1 className="mt-6 max-w-3xl text-4xl font-bold text-white sm:text-6xl">
            {service.heading || service.name}
          </h1>
          {service.intro && (
            <p className="mt-6 max-w-2xl text-lg text-navy-100 sm:text-xl">{service.intro}</p>
          )}
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#quote" className="btn btn-primary">
              Get a free quote
            </a>
            {settings?.phone && (
              <a href={formatPhoneHref(settings.phone)} className="btn btn-secondary">
                Call or text {settings.phone}
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="container grid gap-12 py-16 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PortableText value={service.body} />
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl bg-navy-950 p-8 text-white">
            <p className="font-display text-2xl font-semibold">
              Refinish for a fraction of replacement
            </p>
            <ul className="mt-6 space-y-3 text-navy-100">
              <li>✓ Usually done in one visit</li>
              <li>✓ Ready to use in 24 hours</li>
              <li>✓ 5-year written warranty</li>
              <li>✓ Family owned, not a franchise</li>
            </ul>
            <a href="#quote" className="btn btn-primary mt-8 w-full">
              Get a free quote
            </a>
          </div>
        </aside>
      </div>

      {service.faqs?.length ? (
        <section className="bg-porcelain py-20">
          <div className="container max-w-3xl">
            <h2 className="mb-10 text-center text-3xl font-bold sm:text-4xl">F.A.Q.</h2>
            <FaqList items={service.faqs} />
          </div>
        </section>
      ) : null}

      {service.beforeAfters?.length ? (
        <section className="bg-porcelain py-20">
          <div className="container">
            <h2 className="mb-10 text-3xl font-bold">{service.name} before and after</h2>
            <BeforeAfterGrid items={service.beforeAfters} />
          </div>
        </section>
      ) : null}

      {service.reviews?.length ? (
        <section className="py-20">
          <div className="container">
            <h2 className="mb-10 text-3xl font-bold">Recent {service.name?.toLowerCase()} jobs</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {service.reviews.map((r) => (
                <ReviewCard key={r._id} review={r} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {service.related?.length ? (
        <section className="py-20">
          <div className="container">
            <h2 className="mb-10 text-3xl font-bold">Related Services</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {service.related.map((r) => (
                <ServiceCard key={r.slug} service={r} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <QuoteBlock settings={settings} />
    </>
  )
}

function BreadcrumbsOnly({name, slug}: {name: string; slug: string}) {
  return (
    <div className="border-b border-navy-100">
      <div className="container py-3">
        <Breadcrumbs items={[{name, path: `/${slug}/`}]} />
      </div>
    </div>
  )
}
