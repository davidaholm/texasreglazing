import type {Metadata} from 'next'

import type {HomePageQueryResult} from '@/sanity.types'
import Sections from '@/app/components/Sections'
import {getSettings} from '@/sanity/lib/fetch'
import {sanityFetch} from '@/sanity/lib/live'
import {homePageQuery} from '@/sanity/lib/queries'
import {buildMetadata} from '@/sanity/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const [{data}, settings] = await Promise.all([
    sanityFetch({query: homePageQuery, stega: false}),
    getSettings(false),
  ])
  const home = data as HomePageQueryResult
  // Home title is the suffix alone, as on WordPress: "Bathtub Refinishing and Tile Refinishing | Texas Reglazing"
  return buildMetadata({path: '/', seo: home?.seo, title: null, settings})
}

export default async function HomePage() {
  const [{data}, settings] = await Promise.all([sanityFetch({query: homePageQuery}), getSettings()])
  const home = data as HomePageQueryResult
  if (!home?.sections?.length) {
    return (
      <div className="container py-32 text-center">
        <h1 className="text-4xl font-bold">Texas Reglazing</h1>
        <p className="mt-4 text-navy-600">
          Add sections to the Home Page in the Studio to build this page.
        </p>
      </div>
    )
  }
  return <Sections sections={home.sections} settings={settings} />
}
