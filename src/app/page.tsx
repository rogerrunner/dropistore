import { getAllProducts } from '@/lib/dropi'
import ProductGrid from '@/components/ProductGrid'
import TrustBadges from '@/components/ui/TrustBadges'
import Link from 'next/link'

export const revalidate = 3600

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'

export default async function HomePage() {
  const products = await getAllProducts()
  const featured = products.slice(0, 8)
  const topSellers = products.filter((p) => p.stock > 0).slice(0, 4)

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-50 to-white py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
            Los mejores productos{' '}
            <span className="text-brand-600">con envío a toda Colombia 🇨🇴</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-xl mx-auto mb-6">
            Pago contra entrega · Garantía de satisfacción · Soporte 24/7 por WhatsApp
          </p>
          <Link
            href="/productos"
            className="inline-block bg-brand-500 hover:bg-brand-600 text-white font-bold px-8 py-3 rounded-full text-lg transition-colors shadow-md"
          >
            Ver todo el catálogo →
          </Link>
        </div>
      </section>

      {/* Trust strip */}
      <div className="max-w-6xl mx-auto px-4 mt-4">
        <TrustBadges />
      </div>

      {/* Featured products */}
      <section id="ofertas" className="max-w-6xl mx-auto px-4 py-10">
        <ProductGrid products={featured} title="🔥 Más vendidos" />
        <div className="text-center mt-8">
          <Link
            href="/productos"
            className="text-brand-600 hover:text-brand-700 font-semibold underline underline-offset-2"
          >
            Ver todos los productos →
          </Link>
        </div>
      </section>

      {/* Social proof banner */}
      <section className="bg-brand-600 text-white py-8 px-4 text-center">
        <p className="text-xl font-bold mb-2">
          🎉 +5.000 pedidos entregados en Colombia
        </p>
        <p className="text-sm opacity-90">
          Clientes satisfechos en Bogotá, Medellín, Cali, Barranquilla y todo el país
        </p>
      </section>

      {/* Top sellers */}
      {topSellers.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-10">
          <ProductGrid products={topSellers} title="⚡ Ofertas del día" />
        </section>
      )}

      {/* Features */}
      <section className="bg-gray-50 py-12 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          {[
            { icon: '🚚', title: 'Envío rápido', desc: 'Recibe en 2 a 5 días hábiles a cualquier ciudad' },
            { icon: '🔒', title: 'Pago seguro', desc: 'PSE, tarjetas, Efecty y pago contra entrega' },
            { icon: '↩️', title: 'Sin riesgo', desc: '15 días para cambios o devolución sin preguntas' },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="text-4xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-gray-800 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
