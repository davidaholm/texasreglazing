import type {MetadataRoute} from 'next'

import {SITE_URL} from '@/sanity/lib/seo'

export default function robots(): MetadataRoute.Robots {
  // Only the production domain is indexable; Vercel previews stay out of Google.
  const isProd = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === 'production' : true
  return isProd
    ? {
        rules: [{userAgent: '*', allow: '/', disallow: ['/api/']}],
        sitemap: `${SITE_URL}/sitemap.xml`,
      }
    : {rules: [{userAgent: '*', disallow: '/'}]}
}
