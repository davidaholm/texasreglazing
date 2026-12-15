import './globals.css'

import {SpeedInsights} from '@vercel/speed-insights/next'
import type {Metadata, Viewport} from 'next'
import {Inter, Rubik} from 'next/font/google'
import {draftMode} from 'next/headers'
import {VisualEditing} from 'next-sanity/visual-editing'
import {Toaster} from 'sonner'

import {handleError} from '@/app/client-utils'
import DraftModeToast from '@/app/components/DraftModeToast'
import Footer from '@/app/components/Footer'
import GoogleAnalytics from '@/app/components/GoogleAnalytics'
import Header from '@/app/components/Header'
import ScrollToTop from '@/app/components/ScrollToTop'
import JsonLd, {siteJsonLd} from '@/app/components/JsonLd'
import {getSettings} from '@/sanity/lib/fetch'
import {SanityLive} from '@/sanity/lib/live'
import {SITE_URL} from '@/sanity/lib/seo'

/** Favicon from Site Settings. Raster images are cropped square and sized by the Sanity image CDN. */
function faviconIcons(favicon: {url: string | null; mimeType: string | null} | null | undefined) {
  if (!favicon?.url) return undefined
  const {url, mimeType} = favicon
  if (mimeType === 'image/svg+xml' || mimeType?.includes('icon')) {
    return {icon: [{url, type: mimeType}], apple: undefined}
  }
  const sized = (size: number) => `${url}?w=${size}&h=${size}&fit=crop&fm=png`
  return {
    icon: [
      {url: sized(32), sizes: '32x32', type: 'image/png'},
      {url: sized(192), sizes: '192x192', type: 'image/png'},
    ],
    apple: [{url: sized(180), sizes: '180x180', type: 'image/png'}],
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings(false)
  return {
    metadataBase: new URL(SITE_URL),
    icons: faviconIcons(settings?.favicon),
    verification: settings?.googleSiteVerification
      ? {google: settings.googleSiteVerification}
      : undefined,
  }
}

/** Analytics only on the production site, so previews and local dev don't pollute the data. */
const IS_LIVE_SITE =
  process.env.NODE_ENV === 'production' &&
  (process.env.VERCEL_ENV ? process.env.VERCEL_ENV === 'production' : true)

export const viewport: Viewport = {themeColor: '#121e2d'}

const inter = Inter({variable: '--font-inter', subsets: ['latin'], display: 'swap'})
const rubik = Rubik({
  variable: '--font-rubik',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
})

export default async function RootLayout({children}: LayoutProps<'/'>) {
  const {isEnabled: isDraftMode} = await draftMode()
  const settings = await getSettings()

  return (
    <html
      lang="en-US"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${rubik.variable}`}
    >
      <body>
        <JsonLd data={siteJsonLd(await getSettings(false))} />
        {IS_LIVE_SITE && settings?.googleAnalyticsId && !isDraftMode && (
          <GoogleAnalytics id={settings.googleAnalyticsId} />
        )}
        <Toaster />
        {isDraftMode && (
          <>
            <DraftModeToast />
            <VisualEditing />
          </>
        )}
        <SanityLive onError={handleError} />
        <ScrollToTop />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <Header settings={settings} />
        <main id="main">{children}</main>
        <Footer settings={settings} />
        <SpeedInsights />
      </body>
    </html>
  )
}
