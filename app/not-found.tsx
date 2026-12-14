import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container py-32 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-amber-600">404</p>
      <h1 className="mt-4 text-4xl font-bold">We couldn’t find that page</h1>
      <p className="mt-4 text-navy-600">It may have moved. Try one of these instead:</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-dark">
          Home
        </Link>
        <Link href="/services/" className="btn btn-dark">
          Services
        </Link>
        <Link href="/quote/" className="btn btn-primary">
          Get a free quote
        </Link>
      </div>
    </div>
  )
}
