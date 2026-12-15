import type {AreaTemplateQueryResult, CountyQueryResult} from '@/sanity.types'
import type {Metadata} from 'next'
import {notFound} from 'next/navigation'

import AreaPage from '@/app/components/AreaPage'
import {buildClient, fetchQuery, getSettings} from '@/sanity/lib/fetch'
import {areaTemplateQuery, countyQuery, countySlugsQuery} from '@/sanity/lib/queries'
import {buildMetadata} from '@/sanity/lib/seo'
import {fillArea} from '@/sanity/lib/utils'

type Props = {params: Promise<{county: string}>}

export async function generateStaticParams() {
  return buildClient.fetch(countySlugsQuery)
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {county} = await params
  const [data, template, settings] = await Promise.all([
    fetchQuery<CountyQueryResult>(countyQuery, {county}, false),
    fetchQuery<AreaTemplateQueryResult>(areaTemplateQuery, {}, false),
    getSettings(false),
  ])
  if (!data) return {}
  return buildMetadata({
    path: `/service-areas/${county}/`,
    seo: data.seo,
    title: data.name,
    // "Bathtub Refinishing Austin, TX | Texas Reglazing"
    titleFormat: (t) =>
      `Bathtub Refinishing ${t}, TX | ${settings?.businessName || 'Texas Reglazing'}`,
    description: fillArea(template?.areaDescription, data.name ?? ''),
    settings,
  })
}

export default async function CountyPage({params}: Props) {
  const {county} = await params
  const [data, template, settings] = await Promise.all([
    fetchQuery<CountyQueryResult>(countyQuery, {county}),
    fetchQuery<AreaTemplateQueryResult>(areaTemplateQuery),
    getSettings(),
  ])
  if (!data) notFound()
  return (
    <AreaPage
      area={data.name ?? ''}
      crumbs={[
        {name: 'Service Areas', path: '/service-areas/'},
        {name: data.name ?? '', path: `/service-areas/${county}/`},
      ]}
      customIntro={data.customIntro}
      heroImage={data.heroImage}
      template={template}
      towns={data.towns}
      reviews={data.reviews}
      countySlug={county}
      settings={settings}
    />
  )
}
