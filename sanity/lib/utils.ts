import {createImageUrlBuilder, type SanityImageSource} from '@sanity/image-url'
import {createDataAttribute, type CreateDataAttributeProps} from 'next-sanity'

import {dataset, projectId, studioUrl} from '@/sanity/lib/api'

const builder = createImageUrlBuilder({projectId, dataset})

export function urlForImage(source: SanityImageSource) {
  return builder.image(source).format('webp').quality(80)
}

type DataAttributeConfig = CreateDataAttributeProps &
  Required<Pick<CreateDataAttributeProps, 'id' | 'type' | 'path'>>

export function dataAttr(config: DataAttributeConfig) {
  return createDataAttribute({projectId, dataset, baseUrl: studioUrl}).combine(config)
}

/** Replaces {area} in the shared county/town copy. */
export function fillArea<T extends string | null | undefined>(text: T, area: string): T {
  return (text ? text.replaceAll('{area}', area) : text) as T
}
