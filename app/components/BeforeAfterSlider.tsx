'use client'

import {useId, useState} from 'react'

import SanityImage from '@/app/components/SanityImage'

type Img = Parameters<typeof SanityImage>[0]['value']

/**
 * Before/after comparison: the after photo sits on top and is revealed up to the divider.
 * A full-size transparent range input handles mouse drag, touch swipe and arrow keys.
 */
export default function BeforeAfterSlider({
  before,
  after,
  caption,
  landscape = false,
  sizes,
}: {
  before: Img
  after: Img
  caption?: string | null
  /** Landscape pairs are cropped 16:9 (1920 × 1080), portrait pairs 9:16 (1080 × 1920). */
  landscape?: boolean
  sizes?: string
}) {
  const [pos, setPos] = useState(50)
  const id = useId()
  const imgProps = {
    width: landscape ? 1920 : 1080,
    height: landscape ? 1080 : 1920,
    mode: 'cover' as const,
    sizes:
      sizes ??
      (landscape
        ? '(min-width: 1024px) 75vw, 100vw'
        : '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'),
    className: 'absolute inset-0 h-full w-full object-cover',
    draggable: false,
  }

  return (
    <figure className="h-full overflow-hidden rounded-3xl bg-white ring-1 ring-navy-100">
      <div
        className={`relative select-none ${landscape ? 'aspect-video' : 'aspect-[9/16]'} overflow-hidden bg-navy-50`}
      >
        <SanityImage value={before} {...imgProps} />
        <div className="absolute inset-0" style={{clipPath: `inset(0 0 0 ${pos}%)`}}>
          <SanityImage value={after} {...imgProps} />
        </div>

        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-navy-950/80 px-3 py-1 text-xs font-semibold text-white">
          Before
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-navy-950">
          After
        </span>

        {/* Divider and handle */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(0,0,0,0.4)]"
          style={{left: `${pos}%`}}
        >
          <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-navy-900 shadow-lg">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <label htmlFor={id} className="sr-only">
          Drag to compare before and after
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-valuetext={`${Math.round(pos)}% before`}
          className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0"
        />
      </div>
      {caption && <figcaption className="p-4 text-sm text-navy-600">{caption}</figcaption>}
    </figure>
  )
}
