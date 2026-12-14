import type {Metadata} from 'next'

import {urlForImage} from '@/sanity/lib/utils'

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://texasreglazing.com').replace(
  /\/$/,
  '',
)
export const DEFAULT_TITLE_SUFFIX = 'Bathtub Refinishing and Tile Refinishing | Texas Reglazing'

type Seo = {
  title?: string | null
  description?: string | null
  canonical?: string | null
  noIndex?: boolean | null
  image?: unknown
} | null

type SettingsForSeo = {
  titleSuffix?: string | null
  defaultDescription?: string | null
  defaultShareImage?: unknown
  businessName?: string | null
} | null

/**
 * Titles match the WordPress/Yoast format exactly so Google sees no change:
 *   "<Page title> | Bathtub Refinishing and Tile Refinishing | Texas Reglazing"
 * An explicit SEO title is used as written.
 */
export function buildMetadata({
  path,
  seo,
  title,
  titleFormat = (t, suffix) => (t ? `${t} | ${suffix}` : suffix),
  description,
  settings,
}: {
  path: string
  seo?: Seo
  title?: string | null
  titleFormat?: (title: string | null | undefined, suffix: string) => string
  description?: string | null
  settings: SettingsForSeo
}): Metadata {
  const suffix = settings?.titleSuffix || DEFAULT_TITLE_SUFFIX
  const fullTitle = seo?.title || titleFormat(title, suffix)
  const desc = seo?.description || description || settings?.defaultDescription || undefined
  const canonical = seo?.canonical || `${SITE_URL}${path}`
  const shareImage = (seo?.image || settings?.defaultShareImage) as
    | Parameters<typeof urlForImage>[0]
    | undefined
  const ogImage =
    shareImage && (shareImage as {asset?: unknown}).asset
      ? urlForImage(shareImage).width(1200).height(630).fit('crop').format('jpg').url()
      : undefined

  return {
    title: {absolute: fullTitle},
    description: desc,
    alternates: {canonical},
    robots: seo?.noIndex ? {index: false, follow: true} : undefined,
    openGraph: {
      title: fullTitle,
      description: desc,
      url: canonical,
      siteName: settings?.businessName || 'Texas Reglazing',
      locale: 'en_US',
      type: 'website',
      images: ogImage ? [{url: ogImage, width: 1200, height: 630}] : undefined,
    },
    twitter: {card: 'summary_large_image'},
  }
}
