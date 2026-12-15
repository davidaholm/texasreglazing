import Link from 'next/link'

import SanityImage from '@/app/components/SanityImage'
import Stars from '@/app/components/Stars'
import type {ReviewCardValue} from '@/app/components/types'

/** "Mar 4, 2026" from a Sanity date ("2026-03-04"), read at noon so time zones can't shift the day. */
const formatDate = (d?: string | null) =>
  d
    ? new Date(`${d}T12:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null

export default function ReviewCard({
  review,
  headingLevel = 'h3',
}: {
  review: ReviewCardValue
  headingLevel?: 'h2' | 'h3'
}) {
  const H = headingLevel
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-navy-100">
      {review.photo?.asset && (
        <Link
          href={`/review/${review.slug}/`}
          className="block aspect-[4/3] overflow-hidden bg-navy-50"
          tabIndex={-1}
        >
          <SanityImage
            value={review.photo}
            width={640}
            height={480}
            mode="cover"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-2">
          <Stars rating={review.rating} />
          {review.source && (
            <span className="text-xs font-medium text-navy-400">via {review.source}</span>
          )}
        </div>
        <H className="mt-3 text-lg font-semibold leading-snug">
          <Link href={`/review/${review.slug}/`} className="hover:text-navy-600">
            {review.title}
          </Link>
        </H>
        {review.quote && review.quote !== review.title && (
          <p className="mt-3 line-clamp-4 text-navy-600">“{review.quote}”</p>
        )}
        <p className="mt-auto pt-4 text-sm font-medium text-navy-500">
          {[review.customerName, review.cityName].filter(Boolean).join(' · ')}
        </p>
        {review.reviewDate && (
          <time dateTime={review.reviewDate} className="mt-1 text-sm text-navy-400">
            {formatDate(review.reviewDate)}
          </time>
        )}
      </div>
    </article>
  )
}
