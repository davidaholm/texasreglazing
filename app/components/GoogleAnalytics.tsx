import Script from 'next/script'

/** Google Analytics 4 (gtag.js), loaded after the page is interactive so it doesn't slow it down. */
export default function GoogleAnalytics({id}: {id: string}) {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`}
      </Script>
    </>
  )
}
