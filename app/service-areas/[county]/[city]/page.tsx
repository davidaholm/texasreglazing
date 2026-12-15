import type {AreaTemplateQueryResult, CityQueryResult} from '@/sanity.types'
import type {Metadata} from 'next'
import {notFound} from 'next/navigation'

import AreaPage from '@/app/components/AreaPage'
import {buildClient, fetchQuery, getSettings} from '@/sanity/lib/fetch'
import {areaTemplateQuery, cityQuery, citySlugsQuery} from '@/sanity/lib/queries'
import {buildMetadata} from '@/sanity/lib/seo'
import {fillArea} from '@/sanity/lib/utils'

type Props = {params: Promise<{county: string; city: string}>}

export async function generateStaticParams() {
  return buildClient.fetch(citySlugsQuery)
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {county, city} = await params
  const [data, template, settings] = await Promise.all([
    fetchQuery<CityQueryResult>(cityQuery, {county, city}, false),
    fetchQuery<AreaTemplateQueryResult>(areaTemplateQuery, {}, false),
    getSettings(false),
  ])
  if (!data) return {}
  return buildMetadata({
    path: `/service-areas/${county}/${city}/`,
    seo: data.seo,
    title: data.name,
    // "Bathtub Refinishing Austin, TX | Texas Reglazing"
    titleFormat: (t) =>
      `Bathtub Refinishing ${t}, TX | ${settings?.businessName || 'Texas Reglazing'}`,
    description: fillArea(template?.areaDescription, data.name ?? ''),
    settings,
  })
}

export default async function CityPage({params}: Props) {
  const {county, city} = await params
  const [data, template, settings] = await Promise.all([
    fetchQuery<CityQueryResult>(cityQuery, {county, city}),
    fetchQuery<AreaTemplateQueryResult>(areaTemplateQuery),
    getSettings(),
  ])
  if (!data) notFound()
  return (
    <AreaPage
      area={data.name ?? ''}
      crumbs={[
        {name: 'Service Areas', path: '/service-areas/'},
        {name: data.county?.name ?? '', path: `/service-areas/${county}/`},
        {name: data.name ?? '', path: `/service-areas/${county}/${city}/`},
      ]}
      customIntro={data.customIntro}
      heroImage={data.heroImage}
      template={template}
      reviews={data.reviews}
      beforeAfters={data.beforeAfters}
      settings={settings}
    />
  )
}
