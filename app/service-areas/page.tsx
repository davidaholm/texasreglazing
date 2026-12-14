import type {Metadata} from 'next'

import type {PageQueryResult} from '@/sanity.types'
import Breadcrumbs from '@/app/components/Breadcrumbs'
import Sections from '@/app/components/Sections'
import {getSettings} from '@/sanity/lib/fetch'
import {sanityFetch} from '@/sanity/lib/live'
import {pageQuery} from '@/sanity/lib/queries'
import {buildMetadata} from '@/sanity/lib/seo'

/** /service-areas/ is a Page document with the slug "service-areas". */
export async function generateMetadata(): Promise<Metadata> {
  const [{data}, settings] = await Promise.all([
    sanityFetch({query: pageQuery, params: {slug: 'service-areas'}, stega: false}),
    getSettings(false),
  ])
  const page = data as PageQueryResult
  return buildMetadata({
    path: '/service-areas/',
    seo: page?.seo,
    title: page?.title || 'Service Areas',
    settings,
  })
}

export default async function ServiceAreasPage() {
  const [{data}, settings] = await Promise.all([
    sanityFetch({query: pageQuery, params: {slug: 'service-areas'}}),
    getSettings(),
  ])
  const page = data as PageQueryResult
  const first = page?.sections?.[0]?._type
  return (
    <>
      {first !== 'heroSection' && (
        <div className="bg-porcelain">
          <div className="container py-14">
            <Breadcrumbs items={[{name: 'Service Areas', path: '/service-areas/'}]} />
            <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
              {page?.title === 'Service Areas' ? 'Service Area' : page?.title || 'Service Area'}
            </h1>
          </div>
        </div>
      )}
      {/* Add a Page with the slug "service-areas" and a "Service areas" section to fill this page. */}
      <Sections sections={page?.sections} settings={settings} />
    </>
  )
}
