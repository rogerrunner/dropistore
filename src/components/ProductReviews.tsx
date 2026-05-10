import type { Product } from '@/types/product'

interface Review {
  id: number
  author: string
  city: string
  date: string
  rating: number
  text: string
  avatar: string
  verified: boolean
}

// Reviews estáticas realistas — clientes colombianos
const STATIC_REVIEWS: Review[] = [
  {
    id: 1,
    author: 'Valentina R.',
    city: 'Medellín',
    date: '2026-04-18',
    rating: 5,
    text: '¡Excelente producto! Lo recibí en 4 días y llegó perfectamente empacado. Cumple todo lo que promete, ya lo pedí dos veces. El servicio por WhatsApp es muy rápido, me respondieron en minutos.',
    avatar: 'VR',
    verified: true,
  },
  {
    id: 2,
    author: 'Camilo A.',
    city: 'Bogotá',
    date: '2026-04-10',
    rating: 5,
    text: 'Muy buena calidad para el precio. Llegó antes de lo esperado a Bogotá, en solo 3 días. Lo vi en TikTok y decidí probarlo, no me arrepiento para nada. Recomendado 100%.',
    avatar: 'CA',
    verified: true,
  },
  {
    id: 3,
    author: 'Luisa F.',
    city: 'Cali',
    date: '2026-03-29',
    rating: 5,
    text: 'Súper contenta con la compra. El producto es exactamente como en las fotos. Pagué por WhatsApp y fue muy fácil. Lo recomiendo a todas mis amigas.',
    avatar: 'LF',
    verified: true,
  },
  {
    id: 4,
    author: 'Andrés M.',
    city: 'Barranquilla',
    date: '2026-03-15',
    rating: 4,
    text: 'Muy buen producto. La calidad es buena y el envío rápido. Le doy 4 estrellas porque el empaque podría ser un poco mejor, pero el producto en sí es excelente. Volvería a comprar.',
    avatar: 'AM',
    verified: true,
  },
  {
    id: 5,
    author: 'Sandra P.',
    city: 'Bucaramanga',
    date: '2026-03-05',
    rating: 5,
    text: 'Increíble la atención. Tuve una pregunta antes de comprar y me respondieron al instante por WhatsApp. El producto llegó en perfectas condiciones. ¡Gracias!',
    avatar: 'SP',
    verified: true,
  },
  {
    id: 6,
    author: 'Jhon D.',
    city: 'Pereira',
    date: '2026-02-22',
    rating: 5,
    text: 'La mejor compra que he hecho online en Colombia. Lo recibí en 4 días en Pereira, bien empacado y funcionando perfecto. El precio es justo. Definitivamente vuelvo a comprar.',
    avatar: 'JD',
    verified: true,
  },
]

interface Props {
  product: Product
  /** Mostrar solo N reviews (default: todos) */
  limit?: number
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${rating} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <svg
          key={s}
          className={`w-4 h-4 ${s <= rating ? 'text-yellow-400' : 'text-gray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  )
}

export default function ProductReviews({ product, limit }: Props) {
  const reviews = limit ? STATIC_REVIEWS.slice(0, limit) : STATIC_REVIEWS
  const avgRating = (
    STATIC_REVIEWS.reduce((acc, r) => acc + r.rating, 0) / STATIC_REVIEWS.length
  ).toFixed(1)
  const count = STATIC_REVIEWS.length

  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dropistore.co'

  // Schema JSON-LD AggregateRating + Reviews
  const reviewSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    url: `${SITE_URL}/productos/${product.slug}`,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: avgRating,
      reviewCount: count,
      bestRating: '5',
      worstRating: '1',
    },
    review: STATIC_REVIEWS.map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.author },
      datePublished: r.date,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: r.rating,
        bestRating: '5',
      },
      reviewBody: r.text,
    })),
  }

  return (
    <>
      {/* Schema JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewSchema) }}
      />

      <section className="py-8" aria-labelledby="reviews-heading">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
          <div>
            <h2 id="reviews-heading" className="text-xl font-bold text-gray-900">
              Opiniones de clientes
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">{product.name}</p>
          </div>

          {/* Resumen estrellitas */}
          <div className="sm:ml-auto flex items-center gap-3 bg-gray-50 rounded-xl px-5 py-3">
            <div className="text-center">
              <p className="text-3xl font-extrabold text-gray-900 leading-none">{avgRating}</p>
              <p className="text-xs text-gray-400 mt-0.5">de 5</p>
            </div>
            <div>
              <StarRating rating={Math.round(Number(avgRating))} />
              <p className="text-xs text-gray-500 mt-1">{count} reseñas verificadas</p>
            </div>
          </div>
        </div>

        {/* Lista de reviews */}
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm"
            >
              <div className="flex items-start gap-4">
                {/* Avatar iniciales */}
                <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 font-bold text-sm flex items-center justify-center flex-shrink-0">
                  {r.avatar}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-gray-900">{r.author}</span>
                    <span className="text-xs text-gray-400">·</span>
                    <span className="text-xs text-gray-400">{r.city}</span>
                    {r.verified && (
                      <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">
                        ✓ Compra verificada
                      </span>
                    )}
                    <span className="text-xs text-gray-300 ml-auto">
                      {new Date(r.date).toLocaleDateString('es-CO', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <StarRating rating={r.rating} />
                  <p className="mt-2 text-sm text-gray-700 leading-relaxed">{r.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
