import {defineQuery} from 'next-sanity'

/** Builds the public path of any routable document. Keep in sync with app/ routes. */
const pathOf = (ref: string) => /* groq */ `select(
  ${ref}._type == "homePage" => "/",
  ${ref}._type == "page" => "/" + ${ref}.slug.current + "/",
  ${ref}._type == "service" => "/services/" + ${ref}.slug.current + "/",
  ${ref}._type == "review" => "/review/" + ${ref}.slug.current + "/",
  ${ref}._type == "county" => "/service-areas/" + ${ref}.slug.current + "/",
  ${ref}._type == "city" => "/service-areas/" + ${ref}.county->slug.current + "/" + ${ref}.slug.current + "/"
)`

const link = /* groq */ `{
  linkType,
  openInNewTab,
  "href": select(
    linkType == "internal" => ${pathOf('internal->')},
    linkType == "phone" => "tel:" + *[_id == "siteSettings"][0].phone,
    linkType == "quote" => "#quote",
    href
  )
}`

const button = /* groq */ `{_key, label, style, "link": link${link}}`

const image = /* groq */ `{..., asset->{_id, url, metadata {lqip, dimensions}}}`

const richText = /* groq */ `[]{
  ...,
  _type == "altImage" => ${image},
  markDefs[]{..., _type == "link" => ${link}}
}`

const reviewCard = /* groq */ `{
  _id, title, "slug": slug.current, reviewDate, customerName, cityName, rating, source, quote,
  "photo": photos[0]${image},
  "services": services[]->name
}`

const beforeAfterCard = /* groq */ `{
  _id, title, cityName, before${image}, after${image},
  "town": city->name
}`

const sections = /* groq */ `sections[]{
  ...,
  _type == "heroSection" => {..., image${image}, buttons[]${button}},
  _type == "ctaSection" => {..., buttons[]${button}},
  _type == "richTextSection" => {..., body${richText}},
  _type == "gallerySection" => {..., items[]{..., _type == "altImage" => ${image}, before${image}, after${image}}},
  _type == "serviceCardsSection" => {
    ...,
    "services": select(
      count(services) > 0 => services[]->{name, "slug": slug.current, shortDescription, cardImage${image}},
      *[_type == "service" && defined(slug.current)] | order(orderRank asc) {name, "slug": slug.current, shortDescription, cardImage${image}}
    )
  },
  _type == "testimonialsSection" => {
    ...,
    "reviews": select(
      count(reviews) > 0 => reviews[]->${reviewCard},
      *[_type == "review" && rating == 5] | order(reviewDate desc)[0...6]${reviewCard}
    )
  },
  _type == "beforeAfterGridSection" => {
    ...,
    "items": *[_type == "beforeAfter" && defined(before.asset) && defined(after.asset) && (count(coalesce(^.services, [])) == 0 || references(^.services[]._ref))]
      | order(coalesce(completedDate, _createdAt) desc)${beforeAfterCard}
  },
  _type == "faqSection" => {
    ...,
    "items": select(
      count(items) > 0 => items[]->{"_key": _id, question, answer},
      *[_type == "faq"] | order(orderRank asc, question asc){"_key": _id, question, answer}
    )
  },
  _type == "reviewGridSection" => {
    ...,
    "reviews": *[_type == "review" && defined(slug.current)] | order(reviewDate desc)${reviewCard}
  },
  _type == "serviceAreaSection" => {
    ...,
    "counties": *[_type == "county" && defined(slug.current)] | order(name asc) {
      _id, name, "slug": slug.current,
      "towns": *[_type == "city" && county._ref == ^._id && defined(slug.current)] | order(name asc) {_id, name, "slug": slug.current}
    }
  }
}`

const seo = /* groq */ `seo{title, description, canonical, noIndex, image}`

export const settingsQuery = defineQuery(`*[_type == "settings" && _id == "siteSettings"][0]{
  ...,
  logo${image},
  "favicon": favicon.asset->{url, mimeType},
  mainNav[]{_key, label, "link": link${link}, children[]${button}},
  footerLinks[]${button},
  "reviewStats": {
    "count": count(*[_type == "review"]),
    "average": math::avg(*[_type == "review"].rating)
  },
  "services": *[_type == "service" && defined(slug.current)] | order(orderRank asc) {name, "slug": slug.current}
}`)

export const homePageQuery = defineQuery(
  `*[_type == "homePage" && _id == "homePage"][0]{_id, _type, title, ${sections}, ${seo}}`,
)

export const pageQuery = defineQuery(`*[_type == "page" && slug.current == $slug][0]{
  _id, _type, title, "slug": slug.current, ${sections}, ${seo}
}`)

export const serviceQuery = defineQuery(`*[_type == "service" && slug.current == $slug][0]{
  _id, _type, name, heading, intro, "slug": slug.current,
  heroImage${image},
  body${richText},
  "faqs": faqs[]->{"_key": _id, question, answer},
  "related": select(
    count(related) > 0 => related[]->{name, "slug": slug.current, shortDescription, cardImage${image}},
    *[_type == "service" && slug.current != $slug && defined(slug.current)] | order(orderRank asc) {name, "slug": slug.current, shortDescription, cardImage${image}}
  ),
  "reviews": *[_type == "review" && ^._id in services[]._ref] | order(reviewDate desc)[0...3]${reviewCard},
  "beforeAfters": *[_type == "beforeAfter" && defined(before.asset) && defined(after.asset) && ^._id in services[]._ref] | order(coalesce(completedDate, _createdAt) desc)[0...6]${beforeAfterCard},
  ${seo}
}`)

export const reviewQuery = defineQuery(`*[_type == "review" && slug.current == $slug][0]{
  _id, _type, title, "slug": slug.current, reviewDate, customerName, cityName, rating, source, quote,
  photos[]${image},
  body${richText},
  "services": services[]->{name, "slug": slug.current},
  "town": city->{name, "slug": slug.current, "county": county->slug.current},
  "county": county->{name, "slug": slug.current},
  ${seo}
}`)

export const countyQuery = defineQuery(`*[_type == "county" && slug.current == $county][0]{
  _id, _type, name, "slug": slug.current, customIntro${richText}, heroImage${image}, ${seo},
  "towns": *[_type == "city" && county._ref == ^._id && defined(slug.current)] | order(name asc) {_id, name, "slug": slug.current},
  // Reviews linked to this county first, then reviews from its towns.
  "reviews": *[_type == "review" && (county._ref == ^._id || city->county._ref == ^._id)] | order(select(county._ref == ^._id => 1, 0) desc, reviewDate desc)[0...3]${reviewCard}
}`)

export const cityQuery =
  defineQuery(`*[_type == "city" && slug.current == $city && county->slug.current == $county][0]{
  _id, _type, name, "slug": slug.current, customIntro${richText}, heroImage${image}, ${seo},
  "county": county->{name, "slug": slug.current},
  "reviews": *[_type == "review" && (city._ref == ^._id || cityName match ^.name)] | order(reviewDate desc)[0...3]${reviewCard},
  "beforeAfters": *[_type == "beforeAfter" && defined(before.asset) && defined(after.asset) && (city._ref == ^._id || cityName match ^.name)] | order(coalesce(completedDate, _createdAt) desc)[0...6]${beforeAfterCard}
}`)

/** Shared copy for county/town pages, from Site Settings. */
export const areaTemplateQuery = defineQuery(`*[_type == "settings" && _id == "siteSettings"][0]{
  areaIntro, areaDescription,
  areaServices[]{_key, heading, text, image${image}, "slug": service->slug.current},
  areaBody${richText},
  areaHeroImage${image}
}`)

// Lists for static generation and the sitemap -------------------------------

export const rootSlugsQuery = defineQuery(
  `*[_type == "page" && defined(slug.current) && slug.current != "service-areas"]{"slug": slug.current}`,
)

export const serviceSlugsQuery = defineQuery(
  `*[_type == "service" && defined(slug.current)]{"slug": slug.current}`,
)
export const reviewSlugsQuery = defineQuery(
  `*[_type == "review" && defined(slug.current)]{"slug": slug.current}`,
)
export const countySlugsQuery = defineQuery(
  `*[_type == "county" && defined(slug.current)]{"county": slug.current}`,
)
export const citySlugsQuery = defineQuery(
  `*[_type == "city" && defined(slug.current) && defined(county->slug.current)]{"city": slug.current, "county": county->slug.current}`,
)

export const sitemapQuery =
  defineQuery(`*[_type in ["homePage", "page", "service", "review", "county", "city"] && seo.noIndex != true && (_type == "homePage" || defined(slug.current))]{
  "path": ${pathOf('@')},
  _updatedAt
}`)

export const redirectsQuery = defineQuery(
  `*[_type == "redirect" && defined(source) && defined(destination)]{source, destination, permanent}`,
)
