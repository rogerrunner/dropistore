import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import GoogleAnalytics from '@/components/pixels/GoogleAnalytics'
import MetaPixel from '@/components/pixels/MetaPixel'
import TikTokPixel from '@/components/pixels/TikTokPixel'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import ExitIntentPopup from '@/components/ExitIntentPopup'

const inter = Inter({ subsets: ['latin'] })

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dropistore.co'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Productos con envío a toda Colombia`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Tienda online con los mejores productos de Colombia. Envío rápido, pago seguro y garantía de satisfacción.',
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    url: SITE_URL,
    siteName: SITE_NAME,
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body className={inter.className}>
        <GoogleAnalytics />
        <MetaPixel />
        <TikTokPixel />
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
        {/* Componentes globales de conversión */}
        <WhatsAppFloat />
        <ExitIntentPopup />
      </body>
    </html>
  )
}
