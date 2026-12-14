import 'server-only'

import {cache} from 'react'

import type {SettingsQueryResult} from '@/sanity.types'
import {client} from '@/sanity/lib/client'
import {sanityFetch} from '@/sanity/lib/live'
import {settingsQuery} from '@/sanity/lib/queries'

/** Site Settings, fetched once per request. Pass false for metadata (no stega characters). */
export const getSettings = cache(async (stega: boolean = true): Promise<SettingsQueryResult> => {
  return fetchQuery<SettingsQueryResult>(settingsQuery, {}, stega)
})

/** Published-only client for build-time work (static params, sitemap, redirects). */
export const buildClient = client.withConfig({
  useCdn: false,
  perspective: 'published',
  stega: false,
})

/**
 * Typed wrapper around sanityFetch. Our larger GROQ queries are too big for TypeScript to infer
 * from the query string, so callers name the generated result type: fetchQuery<ReviewQueryResult>(…).
 */
export async function fetchQuery<T>(
  query: string,
  params: Record<string, string> = {},
  stega = true,
): Promise<T> {
  const {data} = stega
    ? await sanityFetch({query, params})
    : await sanityFetch({query, params, stega: false})
  return data as T
}
