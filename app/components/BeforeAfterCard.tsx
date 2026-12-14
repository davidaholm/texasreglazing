import BeforeAfterSlider from '@/app/components/BeforeAfterSlider'

type Img =
  | {
      asset?: {
        _id?: string
        metadata?: {
          lqip?: string | null
          dimensions?: {width?: number | null; height?: number | null} | null
        } | null
      } | null
      alt?: string | null
    }
  | null
  | undefined

/** A pair is landscape when its before photo is wider than tall. */
export function isLandscape(item: {before?: Img}) {
  const d = item.before?.asset?.metadata?.dimensions
  return !!d?.width && !!d?.height && d.width > d.height
}

export type BeforeAfterValue = {
  _id: string
  title?: string | null
  cityName?: string | null
  town?: string | null
  before?: Img
  after?: Img
}

/** One job, shown as a before/after swipe slider. */
export function BeforeAfterCard({item}: {item: BeforeAfterValue}) {
  if (!item.before?.asset || !item.after?.asset) return null
  const place = item.town ? `${item.town}, TX` : item.cityName
  const caption = [item.title, place].filter(Boolean).join(' · ')
  return (
    <BeforeAfterSlider
      before={item.before}
      after={item.after}
      caption={caption}
      landscape={isLandscape(item)}
    />
  )
}

/**
 * Mixed layout: on large screens portrait jobs take 1 of 4 columns and landscape jobs take 3,
 * which gives both about the same height. On tablets landscape jobs take the full row.
 */
export function BeforeAfterGrid({items}: {items?: BeforeAfterValue[] | null}) {
  if (!items?.length) return null
  return (
    <div className="grid grid-flow-row-dense gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item._id}
          className={
            isLandscape(item)
              ? 'sm:col-span-2 lg:col-span-3'
              : 'mx-auto w-full max-w-sm sm:max-w-none'
          }
        >
          <BeforeAfterCard item={item} />
        </div>
      ))}
    </div>
  )
}
