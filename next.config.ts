import type {NextConfig} from 'next'
import {createClient} from 'next-sanity'

/** URLs that existed on WordPress outside the sitemaps. Keep these forever. */
const legacyRedirects = [
  {source: '/review', destination: '/reviews/'},
  {
    source: '/reviews-bathtub-refinishing-and-tile-refinishing-texas-reglazing',
    destination: '/reviews/',
  },
  {source: '/author/:name', destination: '/reviews/'},
  {source: '/service-areas/page/:n', destination: '/service-areas/'},
  {source: '/project', destination: '/before-and-after/'},
  {source: '/project/:slug', destination: '/before-and-after/'},
  {source: '/location', destination: '/service-areas/'},
  {source: '/feed', destination: '/'},
  {source: '/comments/feed', destination: '/'},
  {source: '/sitemap_index.xml', destination: '/sitemap.xml'},
  {source: '/page-sitemap.xml', destination: '/sitemap.xml'},
  {source: '/review-sitemap.xml', destination: '/sitemap.xml'},
  {source: '/location-sitemap.xml', destination: '/sitemap.xml'},
]

/** Redirects managed in the Studio ("Redirects"), read at build time. */
async function sanityRedirects() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  if (!projectId) return []
  try {
    const client = createClient({
      projectId,
      dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
      apiVersion: '2025-09-25',
      useCdn: false,
    })
    const rows = await client.fetch<{source: string; destination: string; permanent?: boolean}[]>(
      `*[_type == "redirect" && defined(source) && defined(destination)]{source, destination, permanent}`,
    )
    // Service pages moved from /<slug>/ (the WordPress URLs) to /services/<slug>/.
    const services = await client.fetch<string[]>(
      `*[_type == "service" && defined(slug.current)].slug.current`,
    )
    // Next.js matches redirect sources without the trailing slash.
    return [
      ...services.map((slug) => ({
        source: `/${slug}`,
        destination: `/services/${slug}/`,
        permanent: true,
      })),
      ...rows.map((r) => ({
        source: r.source.length > 1 ? r.source.replace(/\/$/, '') : r.source,
        destination: r.destination,
        permanent: r.permanent !== false,
      })),
    ]
  } catch (err) {
    console.warn('Could not load redirects from Sanity', err)
    return []
  }
}

const nextConfig: NextConfig = {
  // WordPress URLs all end in "/". Matching that exactly keeps every indexed URL unchanged.
  trailingSlash: true,
  images: {
    remotePatterns: [new URL('https://cdn.sanity.io/**')],
  },
  async redirects() {
    return [...legacyRedirects.map((r) => ({...r, permanent: true})), ...(await sanityRedirects())]
  },
}

export default nextConfig
