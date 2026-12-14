import type {HomePageQueryResult, SettingsQueryResult} from '@/sanity.types'

export type Settings = NonNullable<SettingsQueryResult>
export type Section = NonNullable<NonNullable<HomePageQueryResult>['sections']>[number]
export type SectionOf<T extends Section['_type']> = Extract<Section, {_type: T}>
export type ButtonValue = {
  _key?: string
  label?: string | null
  style?: string | null
  link?: {href?: string | null; openInNewTab?: boolean | null} | null
}
export type ReviewCardValue = {
  _id: string
  title?: string | null
  slug?: string | null
  reviewDate?: string | null
  customerName?: string | null
  cityName?: string | null
  rating?: number | null
  source?: string | null
  quote?: string | null
  photo?: {asset?: {_id?: string} | null; alt?: string | null} | null
  services?: Array<string | null> | null
}

export function formatPhoneHref(phone?: string | null) {
  return phone ? `tel:+1${phone.replace(/\D/g, '').replace(/^1/, '')}` : undefined
}
