import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { getAllProducts, getProductBySlug } from '@/lib/dropi'
import BuyButton from '@/components/BuyButton'
import WompiButton from '@/components/WompiButton'
import PriceDisplay from '@/components/ui/PriceDisplay'
import StockBadge from '@/components/ui/StockBadge'
import UrgencyBadge from '@/components/ui/UrgencyBadge'
import TrustBadges from '@/components/ui/TrustBadges'
import ProductGrid from '@/components/ProductGrid'
import { formatCOP, discountPct } from '@/lib/utils'
import type { Product } from '@/types/product'

export const revalidate = 3600

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dropistore.co'
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'
const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '573024778910'

// ──────────────────────────────────────────────
// Auto-FAQ: generated from product data
// ──────────────────────────────────────────────
function buildFAQ(product: Product) {
  const price = formatCOP(product.price)
  return [
    {
      q: `¿Cuánto cuesta ${product.name}?`,
      a: `El precio de ${product.name} es ${price} COP con envío incluido a todo Colombia. El precio puede cambiar por promociones, verifica el valor actual en esta página.`,
    },
    {
      q: `¿Hacen envíos de ${product.name} a toda Colombia?`,
      a: `Sí, hacemos envíos a todo el territorio colombiano: Bogotá, Medellín, Cali, Barranquilla, Manizales, Pereira, Bucaramanga y resto del país. El tiempo de entrega es de 3 a 5 días hábiles.`,
    },
    {
      q: `¿Cómo pago ${product.name}?`,
      a: `Aceptamos varios métodos de pago: WhatsApp (coordinas el pago directamente), Wompi (tarjeta de crédito/débito, Nequi, PSE, Bancolombia a la mano), y efectivo contra entrega en ciudades principales.`,
    },
    {
      q: `¿${product.name} tiene garantía?`,
      a: `Sí. Todos nuestros productos tienen garantía de satisfacción. Si el producto llega defectuoso o no cumple lo descrito, te hacemos cambio o devolución. Escríbenos al WhatsApp.`,
    },
    {
      q: `¿Es original ${product.name}?`,
      a: `Sí. Trabajamos únicamente con productos verificados y de calidad garantizada a través de la plataforma Dropi Colombia. Todos tienen control de calidad antes del envío.`,
    },
    {
      q: `¿Cuánto tarda el envío de ${product.name}?`,
      a: `El envío tarda entre 3 y 5 días hábiles a la mayoría de ciudades principales. Para zonas rurales o apartadas puede tomar hasta 7 días hábiles.`,
    },
  ]
}

// ──────────────────────────────────────────────
// Static params + metadata
// ──────────────────────────────────────────────
export async function generateStaticParams() {
  const products = await getAllProducts()
  return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return {}

  const img = product.images[0]
  const pct = discountPct(product.price, product.comparePrice)
  const title = `Comprar ${product.name} en Colombia — ${formatCOP(product.price)} COP | ${SITE_NAME}`
  const description = `${product.name} al mejor precio en Colombia: ${formatCOP(product.price)} COP${pct > 0 ? ` (${pct}% dcto)` : ''}. Envío a todo el país en 3–5 días. Paga con Wompi, Nequi o WhatsApp.`

  return {
    title,
    description,
    keywords: [
      product.name,
      `${product.name} Colombia`,
      `comprar ${product.name}`,
      `${product.name} precio`,
      `${product.name} envío Colombia`,
      product.category,
    ].join(', '),
    alternates: { canonical: `${SITE_URL}/productos/${slug}` },
    openGraph: {
      title,
      description,
      images: img ? [{ url: img, width: 800, height: 800, alt: product.name }] : [],
      url: `${SITE_URL}/productos/${slug}`,
      type: 'website',
      siteName: SITE_NAME,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: img ? [img] : [],
    },
  }
}

// ──────────────────────────────────────────────
// Page component
// ──────────────────────────────────────────────
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const allProducts = await getAllProducts()
  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4)

  const img = product.images[0] ?? '/placeholder.webp'
  const faq = buildFAQ(product)
  const pct = discountPct(product.price, product.comparePrice)

  // ── Schema.org: Product ──
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || `${product.name} disponible en Colombia`,
    image: product.images,
    sku: product.sku,
    brand: { '@type': 'Brand', name: SITE_NAME },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/productos/${slug}`,
      priceCurrency: 'COP',
      price: product.price,
      priceValidUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      availability:
        product.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: SITE_NAME },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', currency: 'COP', value: 0 },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
          transitTime: { '@type': 'QuantitativeValue', minValue: 3, maxValue: 5, unitCode: 'DAY' },
        },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'CO' },
      },
    },
    ...(product.rating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating,
        reviewCount: product.reviewCount ?? 12,
        bestRating: 5,
      },
    }),
  }

  // ── Schema.org: FAQPage ──
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }

  // ── Schema.org: BreadcrumbList ──
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Catálogo', item: `${SITE_URL}/productos` },
      { '@type': 'ListItem', position: 3, name: product.name, item: `${SITE_URL}/productos/${slug}` },
    ],
  }

  // ── Schema.org: Speakable (for voice & AI) ──
  const speakableSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: product.name,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '.product-summary', '.faq-answer'],
    },
    url: `${SITE_URL}/productos/${slug}`,
  }

  const waText = encodeURIComponent(
    `Hola! Quiero comprar: ${product.name} — ${formatCOP(product.price)} COP\nLink: ${SITE_URL}/productos/${slug}`
  )

  return (
    <>
      {/* Schemas */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(speakableSchema) }} />

      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Breadcrumb */}
        <nav className="text-xs text-gray-400 mb-4" aria-label="Navegación">
          <a href="/" className="hover:text-green-600">Inicio</a>
          {' › '}
          <a href="/productos" className="hover:text-green-600">Catálogo</a>
          {' › '}
          <a href={`/productos?cat=${encodeURIComponent(product.category)}`} className="hover:text-green-600">
            {product.category}
          </a>
          {' › '}
          <span className="text-gray-700">{product.name}</span>
        </nav>

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">

          {/* Images */}
          <div>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 shadow-sm mb-3">
              <Image
                src={img}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
              {pct > 0 && (
                <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                  -{pct}%
                </span>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.slice(0, 6).map((src, i) => (
                  <div key={i} className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border border-gray-200">
                    <Image src={src} alt={`${product.name} ${i + 1}`} fill className="object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col gap-4">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
              {product.name}
            </h1>

            {/* Summary for speakable/AI */}
            <p className="product-summary text-sm text-gray-500">
              {product.category} · Envío a toda Colombia en 3–5 días · {formatCOP(product.price)} COP
            </p>

            <PriceDisplay price={product.price} comparePrice={product.comparePrice} size="lg" />

            <div className="flex flex-wrap gap-3 items-center">
              <StockBadge stock={product.stock} />
              <UrgencyBadge productId={product.id} />
            </div>

            {product.stock > 0 && (
              <div className="flex flex-col gap-3">
                {/* Primary CTA: WhatsApp */}
                <BuyButton product={product} className="w-full" />
                {/* Secondary CTA: Wompi */}
                <WompiButton product={product} className="w-full" />
                {/* Tertiary: plain WA link */}
                <a
                  href={`https://wa.me/${WA}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center text-xs text-gray-400 hover:text-green-600 underline"
                >
                  o escríbenos por WhatsApp para más info
                </a>
              </div>
            )}

            {product.stock === 0 && (
              <p className="text-red-500 font-medium">Producto agotado temporalmente</p>
            )}

            <TrustBadges />

            {/* Payment methods bar */}
            <div className="flex items-center gap-3 flex-wrap text-xs text-gray-400 border-t pt-3">
              <span className="font-medium text-gray-600">Pagos:</span>
              <span>💳 Wompi</span>
              <span>📱 Nequi</span>
              <span>🏦 PSE</span>
              <span>💬 WhatsApp</span>
              <span>💵 Efectivo</span>
            </div>

            {product.description && (
              <div className="prose prose-sm text-gray-600 max-w-none">
                <h2 className="text-base font-semibold text-gray-800 mb-1">Descripción del producto</h2>
                <p className="whitespace-pre-line">{product.description}</p>
              </div>
            )}

            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map((t) => (
                  <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Shipping info banner ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {[
            { icon: '🚚', title: 'Envío gratis', desc: 'A toda Colombia' },
            { icon: '⏱️', title: '3–5 días hábiles', desc: 'Entrega estimada' },
            { icon: '🔒', title: 'Pago seguro', desc: 'Wompi · Nequi · PSE' },
            { icon: '↩️', title: 'Garantía', desc: 'Satisfacción garantizada' },
          ].map((item) => (
            <div key={item.title} className="bg-gray-50 rounded-xl p-3 text-center">
              <div className="text-2xl mb-1">{item.icon}</div>
              <div className="text-xs font-semibold text-gray-800">{item.title}</div>
              <div className="text-xs text-gray-500">{item.desc}</div>
            </div>
          ))}
        </div>

        {/* ── FAQ Section (SEO + AI gold) ── */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-5">
            Preguntas frecuentes sobre {product.name}
          </h2>
          <div className="space-y-4">
            {faq.map(({ q, a }) => (
              <details
                key={q}
                className="group border border-gray-200 rounded-xl overflow-hidden"
              >
                <summary className="flex justify-between items-center cursor-pointer p-4 font-medium text-gray-800 hover:bg-gray-50 list-none">
                  {q}
                  <span className="text-gray-400 group-open:rotate-180 transition-transform ml-2">▼</span>
                </summary>
                <div className="faq-answer px-4 pb-4 text-sm text-gray-600 leading-relaxed">
                  {a}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* ── Related products ── */}
        {related.length > 0 && (
          <ProductGrid products={related} title={`Más productos de ${product.category}`} />
        )}

        {/* ── Final CTA sticky mobile ── */}
        {product.stock > 0 && (
          <div className="fixed bottom-0 left-0 right-0 md:hidden bg-white border-t border-gray-200 p-3 z-40 shadow-lg">
            <div className="flex gap-3 max-w-sm mx-auto">
              <BuyButton product={product} className="flex-1 text-sm py-2.5" />
              <WompiButton product={product} className="flex-1 text-sm py-2.5" />
            </div>
          </div>
        )}
      </div>
    </>
  )
}
