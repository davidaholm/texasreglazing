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
import Header from '@/app/components/Header'
import JsonLd, {siteJsonLd} from '@/app/components/JsonLd'
import {getSettings} from '@/sanity/lib/fetch'
import {SanityLive} from '@/sanity/lib/live'
import {SITE_URL} from '@/sanity/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
}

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
    <html lang="en-US" className={`${inter.variable} ${rubik.variable}`}>
      <body>
        <JsonLd data={siteJsonLd(await getSettings(false))} />
        <Toaster />
        {isDraftMode && (
          <>
            <DraftModeToast />
            <VisualEditing />
          </>
        )}
        <SanityLive onError={handleError} />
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
