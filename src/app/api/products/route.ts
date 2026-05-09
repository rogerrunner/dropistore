import { NextResponse } from 'next/server'
import { getAllProducts } from '@/lib/dropi'

export const revalidate = 3600

export async function GET() {
  try {
    const products = await getAllProducts()
    return NextResponse.json(products, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    })
  } catch (err) {
    console.error('API /products error:', err)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}
