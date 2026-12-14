import {revalidatePath} from 'next/cache'
import {type NextRequest, NextResponse} from 'next/server'
import {parseBody} from 'next-sanity/webhook'

/**
 * Sanity webhook: called whenever a document is published, changed or deleted.
 * Marks every page (plus the sitemap) as stale, so the next visit renders fresh content.
 * Pages re-render one at a time as they are visited, so this stays cheap for ~250 pages.
 *
 * Set SANITY_REVALIDATE_SECRET in Vercel to the same secret as the webhook in sanity.io/manage.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) {
    return new NextResponse('Missing SANITY_REVALIDATE_SECRET', {status: 500})
  }

  try {
    const {isValidSignature, body} = await parseBody<{_type?: string; _id?: string}>(
      req,
      secret,
      true, // wait until the change is readable from the API before revalidating
    )
    if (!isValidSignature) {
      return new NextResponse('Invalid signature', {status: 401})
    }

    revalidatePath('/', 'layout')
    revalidatePath('/sitemap.xml')

    return NextResponse.json({revalidated: true, type: body?._type, id: body?._id, now: Date.now()})
  } catch (err) {
    console.error(err)
    return new NextResponse(err instanceof Error ? err.message : 'Error', {status: 500})
  }
}
