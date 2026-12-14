import {toPlainText, type PortableTextBlock} from 'next-sanity'

import Icon from '@/app/components/Icon'
import JsonLd, {faqJsonLd} from '@/app/components/JsonLd'
import PortableText from '@/app/components/PortableText'

type Faq = {_key: string; question?: string | null; answer?: unknown[] | null}

/** Accordion that works without JavaScript, plus FAQPage structured data. */
export default function FaqList({
  items,
  structuredData = true,
}: {
  items?: Faq[] | null
  structuredData?: boolean
}) {
  if (!items?.length) return null
  const ld = structuredData
    ? faqJsonLd(
        items.map((f) => ({
          question: f.question,
          answer: f.answer ? toPlainText(f.answer as PortableTextBlock[]) : '',
        })),
      )
    : null
  return (
    <div className="divide-y divide-navy-100 rounded-3xl bg-white ring-1 ring-navy-100">
      {ld && <JsonLd data={ld} />}
      {items.map((f) => (
        <details key={f._key} className="group p-6 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer items-start justify-between gap-4 text-lg font-semibold text-navy-950">
            <h3 className="font-display">{f.question}</h3>
            <Icon
              name="chevron"
              className="mt-1 h-5 w-5 shrink-0 transition group-open:rotate-180"
            />
          </summary>
          <PortableText value={f.answer} className="prose-base mt-3 text-navy-600" />
        </details>
      ))}
    </div>
  )
}
