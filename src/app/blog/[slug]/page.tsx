import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { BLOG_POSTS } from '../posts-data'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dropistore.co'
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'

export async function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = BLOG_POSTS.find((p) => p.slug === slug)
  if (!post) return {}

  const title = `${post.title} | ${SITE_NAME}`
  const description = post.excerpt

  return {
    title,
    description,
    keywords: post.keywords.join(', '),
    authors: [{ name: SITE_NAME }],
    alternates: { canonical: `${SITE_URL}/blog/${slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/blog/${slug}`,
      type: 'article',
      publishedTime: post.date,
      siteName: SITE_NAME,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = BLOG_POSTS.find((p) => p.slug === slug)
  if (!post) notFound()

  const related = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 3)

  // Schema Article JSON-LD
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
    },
    datePublished: post.date,
    dateModified: post.date,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/blog/${slug}`,
    },
    keywords: post.keywords.join(', '),
  }

  // Schema BreadcrumbList
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE_URL}/blog/${slug}` },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-gray-400 mb-6" aria-label="Navegación">
          <Link href="/" className="hover:text-green-600">Inicio</Link>
          {' › '}
          <Link href="/blog" className="hover:text-green-600">Blog</Link>
          {' › '}
          <span className="text-gray-600 line-clamp-1">{post.title}</span>
        </nav>

        {/* Cabecera del artículo */}
        <header className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-semibold text-green-600 uppercase tracking-wide bg-green-50 px-3 py-1 rounded-full">
              {post.category}
            </span>
            <span className="text-xs text-gray-400">{post.readTime} min lectura</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight mb-4">
            {post.title}
          </h1>

          <p className="text-lg text-gray-500 leading-relaxed mb-4">
            {post.excerpt}
          </p>

          <div className="flex items-center gap-3 text-sm text-gray-400 pb-6 border-b border-gray-100">
            <span>
              {new Date(post.date).toLocaleDateString('es-CO', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
            <span>·</span>
            <span>{SITE_NAME}</span>
          </div>
        </header>

        {/* Cuerpo del artículo */}
        <article
          className="prose prose-gray prose-headings:font-bold prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-li:text-gray-700 prose-a:text-green-600 max-w-none"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Keywords (SEO invisible para usuarios) */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <div className="flex flex-wrap gap-2">
            {post.keywords.map((kw) => (
              <span key={kw} className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
                {kw}
              </span>
            ))}
          </div>
        </div>

        {/* CTA Compra */}
        <div className="mt-10 bg-green-50 rounded-2xl p-6 text-center">
          <p className="text-2xl mb-2">🛍️</p>
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            ¿Buscas los mejores productos?
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Envío a toda Colombia en 3 a 5 días hábiles. Pago por WhatsApp, Wompi o contra entrega.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/productos"
              className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-xl transition-colors"
            >
              Ver catálogo →
            </Link>
            <a
              href={`https://wa.me/573024778910?text=${encodeURIComponent('Hola! Leí el artículo y quiero más información sobre sus productos 😊')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white border-2 border-green-600 text-green-700 font-bold px-6 py-3 rounded-xl hover:bg-green-50 transition-colors"
            >
              💬 Preguntar por WhatsApp
            </a>
          </div>
        </div>

        {/* Artículos relacionados */}
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-gray-900 mb-5">Artículos relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/blog/${r.slug}`}
                  className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md p-4 transition-shadow"
                >
                  <div
                    className="h-16 flex items-center justify-center text-3xl rounded-lg mb-3"
                    style={{ backgroundColor: r.coverBg }}
                  >
                    {r.coverEmoji}
                  </div>
                  <p className="text-xs font-semibold text-green-600 mb-1">{r.category}</p>
                  <p className="text-sm font-medium text-gray-800 group-hover:text-green-600 transition-colors leading-snug">
                    {r.title}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
