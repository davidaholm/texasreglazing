import BeforeAfterSlider from '@/app/components/BeforeAfterSlider'

type Img = {asset?: {_id?: string} | null; alt?: string | null} | null | undefined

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
  return <BeforeAfterSlider before={item.before} after={item.after} caption={caption} />
}

export function BeforeAfterGrid({items}: {items?: BeforeAfterValue[] | null}) {
  if (!items?.length) return null
  return (
    <div className="mx-auto grid max-w-sm items-start gap-8 sm:max-w-none sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <BeforeAfterCard key={item._id} item={item} />
      ))}
    </div>
  )
}
