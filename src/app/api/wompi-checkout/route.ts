import { createHash } from 'crypto'
import { NextResponse } from 'next/server'

const PUBLIC_KEY = process.env.WOMPI_PUBLIC_KEY || process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY || ''
const INTEGRITY_SECRET = process.env.WOMPI_INTEGRITY_SECRET || ''
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dropistore.co'

export async function POST(req: Request) {
  if (!PUBLIC_KEY) {
    return NextResponse.json({ error: 'Wompi not configured' }, { status: 500 })
  }

  const { productId, price, productName } = await req.json()

  const ref = `DRP-${productId}-${Date.now()}`
  const amountCents = Math.round(price * 100)
  const currency = 'COP'

  const checkoutUrl = new URL('https://checkout.wompi.co/p/')
  checkoutUrl.searchParams.set('public-key', PUBLIC_KEY)
  checkoutUrl.searchParams.set('currency', currency)
  checkoutUrl.searchParams.set('amount-in-cents', String(amountCents))
  checkoutUrl.searchParams.set('reference', ref)
  checkoutUrl.searchParams.set('redirect-url', `${SITE_URL}/gracias?ref=${ref}`)
  if (productName) checkoutUrl.searchParams.set('name', productName)

  // Integrity signature (required in production)
  if (INTEGRITY_SECRET) {
    const hashInput = `${ref}${amountCents}${currency}${INTEGRITY_SECRET}`
    const integrity = createHash('sha256').update(hashInput).digest('hex')
    checkoutUrl.searchParams.set('signature:integrity', integrity)
  }

  return NextResponse.json({ url: checkoutUrl.toString(), reference: ref })
}
