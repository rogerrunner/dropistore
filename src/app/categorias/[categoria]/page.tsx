import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllProducts, getProductsByCategory } from '@/lib/dropi'
import ProductGrid from '@/components/ProductGrid'
import Link from 'next/link'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dropistore.co'
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'

export const revalidate = 3600

// ──────────────────────────────────────────────
// SEO config por categoría
// ──────────────────────────────────────────────
const CATEGORY_SEO: Record<
  string,
  {
    displayName: string
    h1: string
    description: string
    keywords: string[]
    emoji: string
  }
> = {
  fajas: {
    displayName: 'Fajas Colombianas',
    h1: 'Fajas Colombianas con envío a toda Colombia',
    description:
      'Las mejores fajas colombianas reductoras, postparto y moldeadoras. Envío rápido a Bogotá, Medellín, Cali, Barranquilla y todo Colombia. Precio justo y garantía de calidad.',
    keywords: [
      'fajas colombianas',
      'fajas colombianas barranquilla',
      'fajas colombianas cali',
      'fajas colombianas bogota',
      'faja postparto colombia',
      'faja reductora colombia',
      'shapewear colombia',
      'fajas colombianas precio',
    ],
    emoji: '👗',
  },
  skincare: {
    displayName: 'Skincare y Cuidado de Piel',
    h1: 'Skincare y cuidado de piel para Colombia',
    description:
      'Protectores solares, sérums de vitamina C, cremas antienvejecimiento y más. Productos de belleza con envío a toda Colombia. Ideal para piel latina.',
    keywords: [
      'skincare colombia',
      'protector solar colombia precio',
      'serum vitamina c colombia',
      'cuidado piel colombia',
      'productos belleza colombia',
      'crema facial colombia',
    ],
    emoji: '✨',
  },
  suplementos: {
    displayName: 'Suplementos y Nutrición',
    h1: 'Suplementos y vitaminas con envío a Colombia',
    description:
      'Colágeno, proteínas, vitaminas y suplementos naturales. Todos con registro INVIMA. Envío en 3-5 días a Bogotá, Medellín, Cali y resto del país.',
    keywords: [
      'suplementos colombia',
      'colageno colombia precio',
      'proteina en polvo colombia',
      'vitaminas colombia',
      'suplementos gym colombia',
    ],
    emoji: '💊',
  },
  belleza: {
    displayName: 'Herramientas de Belleza',
    h1: 'Herramientas de belleza y cuidado personal Colombia',
    description:
      'Cepillos secadores, rizadores, planchas de cabello y más herramientas de belleza profesionales. Precio Colombia, envío rápido.',
    keywords: [
      'cepillo secador colombia',
      'rizador automatico colombia',
      'plancha cabello colombia',
      'herramientas belleza colombia',
      'salon casa colombia',
    ],
    emoji: '💇',
  },
  hogar: {
    displayName: 'Hogar y Organización',
    h1: 'Productos para el hogar con envío a Colombia',
    description:
      'Organizadores de cocina, accesorios para baño, ventiladores y artículos prácticos para el hogar. Envío a toda Colombia.',
    keywords: [
      'organizadores hogar colombia',
      'accesorios cocina colombia',
      'articulos hogar colombia',
      'decoracion hogar colombia',
    ],
    emoji: '🏠',
  },
  general: {
    displayName: 'Todos los Productos',
    h1: 'Catálogo de productos con envío a Colombia',
    description:
      'Encuentra los mejores productos en línea con envío a toda Colombia. Pago por WhatsApp, Wompi, PSE y Nequi.',
    keywords: ['tienda online colombia', 'comprar online colombia', 'productos colombia'],
    emoji: '🛍️',
  },
}

function normalizeCat(cat: string): string {
  return cat
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function findSeoConfig(categoria: string) {
  // Buscar por key exacta primero
  if (CATEGORY_SEO[categoria]) return CATEGORY_SEO[categoria]

  // Luego por match parcial
  const key = Object.keys(CATEGORY_SEO).find(
    (k) => normalizeCat(categoria).includes(k) || k.includes(normalizeCat(categoria))
  )
  return CATEGORY_SEO[key ?? 'general']
}

// ──────────────────────────────────────────────
// generateStaticParams
// ──────────────────────────────────────────────
export async function generateStaticParams() {
  const products = await getAllProducts()
  const categories = [...new Set(products.map((p) => normalizeCat(p.category)))]
  return categories.map((categoria) => ({ categoria }))
}

// ──────────────────────────────────────────────
// Metadata
// ──────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>
}): Promise<Metadata> {
  const { categoria } = await params
  const seo = findSeoConfig(categoria)

  return {
    title: `${seo.displayName} | ${SITE_NAME}`,
    description: seo.description,
    keywords: seo.keywords.join(', '),
    alternates: { canonical: `${SITE_URL}/categorias/${categoria}` },
    openGraph: {
      title: `${seo.displayName} | ${SITE_NAME}`,
      description: seo.description,
      url: `${SITE_URL}/categorias/${categoria}`,
      type: 'website',
    },
  }
}

// ──────────────────────────────────────────────
// Page
// ──────────────────────────────────────────────
export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categoria: string }>
}) {
  const { categoria } = await params
  const seo = findSeoConfig(categoria)

  // Obtener productos — intentar match por categoria normalizada
  const allProducts = await getAllProducts()
  const products = allProducts.filter(
    (p) => normalizeCat(p.category) === normalizeCat(categoria)
  )

  if (products.length === 0) notFound()

  // ── Schema BreadcrumbList ──
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Categorías', item: `${SITE_URL}/categorias` },
      {
        '@type': 'ListItem',
        position: 3,
        name: seo.displayName,
        item: `${SITE_URL}/categorias/${categoria}`,
      },
    ],
  }

  // ── Schema ItemList (para Google Rich Results) ──
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: seo.displayName,
    description: seo.description,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 10).map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${SITE_URL}/productos/${p.slug}`,
      name: p.name,
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      {/* Hero de categoría */}
      <section className="bg-gradient-to-br from-green-50 to-white py-10 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <nav className="text-xs text-gray-400 mb-4" aria-label="Navegación">
            <Link href="/" className="hover:text-green-600">Inicio</Link>
            {' › '}
            <Link href="/productos" className="hover:text-green-600">Catálogo</Link>
            {' › '}
            <span className="text-gray-700">{seo.displayName}</span>
          </nav>

          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl">{seo.emoji}</span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">
              {seo.h1}
            </h1>
          </div>
          <p className="text-gray-500 max-w-2xl">{seo.description}</p>

          {/* Keywords para SEO */}
          <div className="flex flex-wrap gap-2 mt-4">
            {seo.keywords.slice(0, 5).map((kw) => (
              <span
                key={kw}
                className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Productos */}
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">
            <strong>{products.length}</strong> productos encontrados
          </p>
          <Link href="/productos" className="text-sm text-green-600 hover:underline">
            Ver todo el catálogo →
          </Link>
        </div>

        <ProductGrid products={products} />

        {/* Texto SEO de la categoría */}
        <div className="mt-12 bg-gray-50 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-3">
            {seo.displayName} en Colombia
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Encuentra la mejor selección de {seo.displayName.toLowerCase()} con envío rápido a toda Colombia.
            Compramos directamente a proveedores verificados para garantizarte la mejor calidad al mejor precio.
            Hacemos envíos a Bogotá, Medellín, Cali, Barranquilla, Manizales, Pereira, Bucaramanga
            y más de 1,000 municipios en todo el territorio nacional.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed mt-3">
            Pago 100% seguro: acepta tarjetas de crédito y débito, PSE, Nequi, Bancolombia
            y pago contra entrega en las principales ciudades. Garantía de satisfacción en todos los pedidos.
          </p>
        </div>
      </main>
    </>
  )
}
