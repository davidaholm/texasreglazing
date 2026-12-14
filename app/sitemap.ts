import type {MetadataRoute} from 'next'

import type {SitemapQueryResult} from '@/sanity.types'
import {buildClient} from '@/sanity/lib/fetch'
import {sitemapQuery} from '@/sanity/lib/queries'
import {SITE_URL} from '@/sanity/lib/seo'

/** /sitemap.xml with every indexable page, at the same URLs WordPress used. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const docs = await buildClient.fetch<SitemapQueryResult>(sitemapQuery)
  const seen = new Set<string>()
  return docs
    .filter((d) => d.path && !seen.has(d.path) && seen.add(d.path))
    .map((d) => ({
      url: `${SITE_URL}${d.path}`,
      lastModified: new Date(d._updatedAt),
      changeFrequency: d.path === '/' ? 'weekly' : 'monthly',
      priority: d.path === '/' ? 1 : d.path!.split('/').length <= 3 ? 0.8 : 0.5,
    }))
}
