# DropisStore — Setup rápido

## 1. Instalar dependencias (Windows Terminal en esta carpeta)

```bash
npm install
```

## 2. Configurar variables de entorno

Copia `.env.example` → `.env.local` y llena los valores:

```bash
copy .env.example .env.local
```

Abre `.env.local` y pega tu token de Dropi (sin la palabra Bearer):

```
DROPI_TOKEN=eyJ0eXAiOiJKV1Qi...  ← tu JWT de Dropi
NEXT_PUBLIC_WHATSAPP_NUMBER=573024778910
NEXT_PUBLIC_SITE_NAME=DropisStore
NEXT_PUBLIC_SITE_URL=https://dropistore.co
```

### ¿Dónde consigo el token de Dropi?
1. Abre Dropi en Chrome → F12 → Network
2. Filtra por `/api/` → busca cualquier request
3. En Headers verás: `x-authorization: Bearer eyJ...`
4. Copia el token (sin la palabra "Bearer")

## 3. Ejecutar en desarrollo

```bash
npm run dev
```

Abre http://localhost:3000 — verás los productos cargados desde Dropi.

## 4. Subir a GitHub

```bash
git init
git add .
git commit -m "feat: DropisStore inicial"
git remote add origin https://github.com/beero/dropistore.git
git push -u origin main
```

## 5. Deplegar en Vercel

1. Ve a vercel.com → New Project → importa el repo
2. En Environment Variables añade las mismas del paso 2
3. Deploy → listo en ~2 min

## Estructura del proyecto

```
src/
  app/
    page.tsx              ← Homepage con hero + productos
    productos/page.tsx    ← Catálogo completo con filtros
    productos/[slug]/     ← Página individual de producto
    api/products/route.ts ← API REST de productos
    sitemap.ts            ← Sitemap dinámico
    robots.ts
    layout.tsx
    globals.css
  components/
    Header.tsx
    Footer.tsx
    BuyButton.tsx         ← Botón WA con eventos GA4+Meta+TikTok
    ProductCard.tsx
    ProductGrid.tsx
    pixels/               ← GA, Meta Pixel, TikTok Pixel
    ui/                   ← PriceDisplay, StockBadge, UrgencyBadge, TrustBadges
  lib/
    dropi.ts              ← Cliente API Dropi con paginación
    utils.ts              ← formatCOP, buildWhatsappUrl, etc.
  types/
    product.ts
```
