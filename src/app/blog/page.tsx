import type { Metadata } from 'next'
import Link from 'next/link'
import { BLOG_POSTS } from './posts-data'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dropistore.co'
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'

export const metadata: Metadata = {
  title: `Blog — Guías de compra y consejos | ${SITE_NAME}`,
  description:
    'Guías de compra, consejos de belleza y salud para Colombia. Encuentra los mejores productos con envío a todo el país.',
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    title: `Blog de ${SITE_NAME}`,
    description: 'Guías y consejos para comprar los mejores productos en Colombia.',
    url: `${SITE_URL}/blog`,
    type: 'website',
  },
}

// Schema BreadcrumbList
const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
  ],
}

export default function BlogPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Hero */}
      <section className="bg-gradient-to-br from-green-50 to-white py-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">
            Blog — Guías y Consejos
          </h1>
          <p className="text-lg text-gray-500 max-w-xl mx-auto">
            Todo lo que necesitas saber para comprar los mejores productos en Colombia con envío rápido.
          </p>
        </div>
      </section>

      {/* Grid artículos */}
      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
            >
              {/* Imagen placeholder con color de categoría */}
              <div
                className="h-40 flex items-center justify-center text-5xl"
                style={{ backgroundColor: post.coverBg }}
              >
                {post.coverEmoji}
              </div>

              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold text-green-600 uppercase tracking-wide">
                    {post.category}
                  </span>
                  <span className="text-xs text-gray-400">·</span>
                  <span className="text-xs text-gray-400">{post.readTime} min lectura</span>
                </div>

                <h2 className="text-base font-bold text-gray-900 group-hover:text-green-600 transition-colors leading-snug mb-2">
                  {post.title}
                </h2>

                <p className="text-sm text-gray-500 leading-relaxed flex-1">
                  {post.excerpt}
                </p>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                  <span className="text-xs text-gray-400">
                    {new Date(post.date).toLocaleDateString('es-CO', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                  <span className="text-xs font-semibold text-green-600 group-hover:underline">
                    Leer más →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA catálogo */}
        <div className="mt-12 text-center bg-green-50 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            ¿Listo para comprar?
          </h3>
          <p className="text-gray-500 mb-4">
            Explora nuestro catálogo con envío a toda Colombia
          </p>
          <Link
            href="/productos"
            className="inline-block bg-green-600 hover:bg-green-700 text-white font-bold px-8 py-3 rounded-full transition-colors"
          >
            Ver catálogo →
          </Link>
        </div>
      </main>
    </>
  )
}
