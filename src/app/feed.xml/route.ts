import { getAllProducts } from '@/lib/dropi'
import { NextResponse } from 'next/server'

export const revalidate = 3600 // actualizar cada hora

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dropistore.co'
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
  try {
    const products = await getAllProducts()

    // Construir feed XML compatible con Meta Commerce Manager y TikTok Shop
    const items = products
      .filter((p) => p.stock > 0 && p.price > 0 && p.images.length > 0)
      .map((p) => {
        const imageUrl = p.images[0] ?? ''
        const productUrl = `${SITE_URL}/productos/${p.slug}`
        const description = p.description
          ? escapeXml(p.description.slice(0, 500))
          : escapeXml(p.name)

        return `
    <item>
      <g:id>${p.id}</g:id>
      <g:title>${escapeXml(p.name)}</g:title>
      <g:description>${description}</g:description>
      <g:link>${productUrl}</g:link>
      <g:image_link>${escapeXml(imageUrl)}</g:image_link>
      ${p.images[1] ? `<g:additional_image_link>${escapeXml(p.images[1])}</g:additional_image_link>` : ''}
      ${p.images[2] ? `<g:additional_image_link>${escapeXml(p.images[2])}</g:additional_image_link>` : ''}
      <g:price>${p.price} COP</g:price>
      ${p.comparePrice > p.price ? `<g:sale_price>${p.price} COP</g:sale_price>` : ''}
      <g:availability>${p.stock > 0 ? 'in stock' : 'out of stock'}</g:availability>
      <g:condition>new</g:condition>
      <g:brand>${escapeXml(SITE_NAME)}</g:brand>
      <g:google_product_category>Apparel &amp; Accessories</g:google_product_category>
      <g:product_type>${escapeXml(p.category)}</g:product_type>
      <g:identifier_exists>no</g:identifier_exists>
      <g:shipping>
        <g:country>CO</g:country>
        <g:service>Envío estándar</g:service>
        <g:price>0 COP</g:price>
      </g:shipping>
      <g:shipping_weight>${p.weight ? `${p.weight} kg` : '0.5 kg'}</g:shipping_weight>
    </item>`
      })
      .join('')

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(SITE_NAME)} — Catálogo de Productos Colombia</title>
    <link>${SITE_URL}</link>
    <description>Catálogo completo de productos con envío a toda Colombia. Pago seguro por WhatsApp, Wompi, PSE y Nequi.</description>
    <language>es-CO</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${items}
  </channel>
</rss>`

    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    })
  } catch (error) {
    console.error('Error generating feed:', error)
    return new NextResponse('Error generating feed', { status: 500 })
  }
}
