export default function Stars({
  rating,
  className = 'h-4 w-4',
}: {
  rating?: number | null
  className?: string
}) {
  const r = Math.round(rating ?? 5)
  return (
    <span className="inline-flex" aria-label={`${rating ?? 5} out of 5 stars`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={`${className} ${i <= r ? 'text-amber-500' : 'text-navy-200'}`}
          fill="currentColor"
          aria-hidden
        >
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
        </svg>
      ))}
    </span>
  )
}
