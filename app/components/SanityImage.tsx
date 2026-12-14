import {assetId, SanityImage as Img, type WrapperProps} from 'sanity-image'

import {dataset, projectId} from '@/sanity/lib/api'

type ImageValue =
  | {
      asset?: {_id?: string; _ref?: string; metadata?: {lqip?: string | null} | null} | null
      alt?: string | null
      hotspot?: {x: number; y: number} | null
      crop?: {top: number; bottom: number; left: number; right: number} | null
    }
  | null
  | undefined

type Props = Omit<WrapperProps<'img'>, 'id' | 'hotspot' | 'crop' | 'alt'> & {
  value: ImageValue
  alt?: string
}

export default function SanityImage({value, alt, ...props}: Props) {
  const ref = value?.asset?._id || value?.asset?._ref
  if (!ref) return null
  return (
    <Img
      baseUrl={`https://cdn.sanity.io/images/${projectId}/${dataset}/`}
      id={assetId({_ref: ref})}
      alt={alt ?? value?.alt ?? ''}
      hotspot={value?.hotspot ?? undefined}
      crop={value?.crop ?? undefined}
      {...props}
    />
  )
}
