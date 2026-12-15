import type {Metadata} from 'next'
import {notFound} from 'next/navigation'

import Breadcrumbs from '@/app/components/Breadcrumbs'
import Sections from '@/app/components/Sections'
import type {PageQueryResult} from '@/sanity.types'
import {buildClient, getSettings} from '@/sanity/lib/fetch'
import {sanityFetch} from '@/sanity/lib/live'
import {pageQuery, rootSlugsQuery} from '@/sanity/lib/queries'
import {buildMetadata} from '@/sanity/lib/seo'

type Props = {params: Promise<{slug: string}>}

/** Pages live at the root: /about-us/, /before-and-after/ … (services are under /services/). */
export async function generateStaticParams() {
  return buildClient.fetch(rootSlugsQuery)
}

async function load(slug: string, stega = true) {
  const {data} = stega
    ? await sanityFetch({query: pageQuery, params: {slug}})
    : await sanityFetch({query: pageQuery, params: {slug}, stega: false})
  return data as PageQueryResult
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params
  const [page, settings] = await Promise.all([load(slug, false), getSettings(false)])
  if (!page) return {}
  return buildMetadata({
    path: `/${slug}/`,
    seo: page.seo,
    title: page.title,
    settings,
  })
}

export default async function RootSlugPage({params}: Props) {
  const {slug} = await params
  const [page, settings] = await Promise.all([load(slug), getSettings()])
  if (!page) notFound()

  {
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
