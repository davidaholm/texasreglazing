import BeforeAfterSlider from '@/app/components/BeforeAfterSlider'
import SanityImage from '@/app/components/SanityImage'

type Img = {asset?: {_id?: string} | null; alt?: string | null} | null | undefined

export type BeforeAfterValue = {
  _id: string
  title?: string | null
  cityName?: string | null
  town?: string | null
  before?: Img
  after?: Img
  image?: Img
}

/** One job: a swipe slider when it has a before/after pair, otherwise the combined photo as-is. */
export function BeforeAfterCard({item}: {item: BeforeAfterValue}) {
  const place = item.town ? `${item.town}, TX` : item.cityName
  const caption = [item.title, place].filter(Boolean).join(' · ')
  if (item.before?.asset && item.after?.asset) {
    return <BeforeAfterSlider before={item.before} after={item.after} caption={caption} />
  }
  if (!item.image?.asset) return null
  return (
    <figure className="overflow-hidden rounded-3xl bg-white ring-1 ring-navy-100">
      <SanityImage
        value={item.image}
        width={800}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="h-auto w-full"
      />
      {caption && <figcaption className="p-4 text-sm text-navy-600">{caption}</figcaption>}
    </figure>
  )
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
