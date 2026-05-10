# DropisStore — Setup completo

## 1. Instalar dependencias (Windows Terminal en esta carpeta)

```bash
npm install
```

## 2. Configurar variables de entorno

Copia `.env.example` → `.env.local` y llena los valores:

```bash
copy .env.example .env.local
```

Abre `.env.local` y configura:

```env
# ── Dropi API ──
DROPI_TOKEN=eyJ0eXAiOiJKV1Qi...   # tu JWT de Dropi (sin la palabra Bearer)
DROPI_API_URL=https://api.dropi.co/api/products/index

# ── Sitio ──
NEXT_PUBLIC_WHATSAPP_NUMBER=573024778910
NEXT_PUBLIC_SITE_NAME=DropisStore
NEXT_PUBLIC_SITE_URL=https://dropistore.co

# ── Analytics ──
NEXT_PUBLIC_GA4_ID=G-XXXXXXXXXX
NEXT_PUBLIC_META_PIXEL_ID=XXXXXXXXXXXXXXXXXX
NEXT_PUBLIC_TIKTOK_PIXEL_ID=CXXXXXXXXXXXXXXXXXX

# ── Wompi ──
NEXT_PUBLIC_WOMPI_PUBLIC_KEY=pub_prod_XXXXXXXXXX

# ── WhatsApp Webhook (Evolution API) ──
EVOLUTION_API_URL=https://tu-evolution-api.com
EVOLUTION_API_KEY=tu-api-key-evolution
EVOLUTION_INSTANCE=dropistore
WHATSAPP_WEBHOOK_SECRET=clave-secreta-para-verificar-webhook
```

### ¿Dónde consigo el token de Dropi?
1. Abre dropi.co en Chrome → F12 → Network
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
git commit -m "feat: DropisStore v2 — componentes conversión + blog + feed"
git remote add origin https://github.com/beero/dropistore.git
git push -u origin main
```

## 5. Deplegar en Vercel

1. Ve a vercel.com → New Project → importa el repo
2. En Environment Variables añade las mismas del paso 2
3. Deploy → listo en ~2 min

---

## WhatsApp Webhook — Autorespuesta

### ¿Qué hace el webhook?
El endpoint `/api/whatsapp-webhook` recibe mensajes entrantes de WhatsApp via Evolution API y responde automáticamente según el contenido:

- **Saludo corto** → Mensaje de bienvenida con menú
- **Intención de compra** ("quiero comprar", "precio", etc.) → Solicita datos de envío
- **Datos de envío enviados** → Confirmación de recepción del pedido
- **Fuera de horario** (dom, o antes 8am/después 8pm) → Mensaje de horario

### Setup Evolution API

**Opción 1: Self-hosted (recomendado para producción)**
```bash
# En un VPS con Docker
docker run -d \
  --name evolution-api \
  -p 8080:8080 \
  -e AUTHENTICATION_API_KEY=tu-api-key \
  atendai/evolution-api:latest
```

**Opción 2: Evolution API Cloud**
- Registrarse en evolution-api.com (plan desde $10 USD/mes)
- Obtener URL y API Key del dashboard

### Conectar WhatsApp Business a Evolution API
1. Ve a `{EVOLUTION_API_URL}/instance/create` con tu API Key
2. Nombre de instancia: `dropistore`
3. Escanea el QR code con el WhatsApp Business del negocio
4. Estado: "open" = conectado correctamente

### Configurar webhook en Evolution API
```bash
curl -X POST "{EVOLUTION_API_URL}/webhook/set/dropistore" \
  -H "apikey: {EVOLUTION_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://dropistore.co/api/whatsapp-webhook",
    "webhook_by_events": true,
    "webhook_base64": false,
    "events": ["messages.upsert"]
  }'
```

### Variables de entorno requeridas
```env
EVOLUTION_API_URL=https://tu-servidor.com
EVOLUTION_API_KEY=tu-clave-api
EVOLUTION_INSTANCE=dropistore
WHATSAPP_WEBHOOK_SECRET=clave-secreta-para-verificar
```

### Prueba local con ngrok
```bash
# Instalar ngrok si no lo tienes
npm install -g ngrok

# En otra terminal
ngrok http 3000

# Usar la URL HTTPS de ngrok como webhook URL durante desarrollo
```

---

## Feed XML para Meta Commerce Manager y TikTok Shop

### ¿Para qué sirve?
El endpoint `/feed.xml` genera un catálogo RSS/XML compatible con:
- **Meta Commerce Manager** → Facebook e Instagram Dynamic Ads
- **TikTok Shop** → Product catalog feed (cuando esté disponible en Colombia)
- **Google Merchant Center** → Google Shopping ads

### URL del feed
```
https://dropistore.co/feed.xml
```

### Subir a Meta Commerce Manager
1. Ve a business.facebook.com → Commerce Manager → Data Sources
2. Crea nueva fuente de datos → Feed URL
3. Pega: `https://dropistore.co/feed.xml`
4. Programar actualización: cada hora
5. Vincular al catálogo de productos

### Subir a TikTok Shop (cuando esté disponible en Colombia)
1. Ve a seller.tiktok.com → Products → Feed Management
2. Nuevo feed → URL feed: `https://dropistore.co/feed.xml`
3. Mapear campos según requerimientos TikTok

---

## Blog SEO

### Artículos incluidos
El blog en `/blog` tiene 5 artículos hardcodeados optimizados para SEO Colombia:
1. Las mejores fajas colombianas 2026
2. Cómo comprar por WhatsApp en Colombia de forma segura
3. Protector solar para piel morena: los mejores del mercado
4. Minoxidil para barba: todo lo que debes saber
5. Cómo hacer dropshipping en Colombia con Dropi

### Agregar nuevos artículos
Editar `src/app/blog/posts-data.ts` — agregar objeto al array `BLOG_POSTS`.

---

## Estructura del proyecto (actualizada)

```
src/
  app/
    page.tsx                          ← Homepage con hero + productos priorizados
    productos/
      page.tsx                        ← Catálogo con SearchBar + filtros
      [slug]/page.tsx                 ← Producto con Reviews + StickyBuyBar
    categorias/
      [categoria]/page.tsx            ← SEO por categoría con breadcrumb schema
    blog/
      page.tsx                        ← Índice del blog
      [slug]/page.tsx                 ← Artículo individual con schema Article
      posts-data.ts                   ← Datos de artículos (editar aquí)
    api/
      products/route.ts               ← API REST proxy Dropi
      wompi-checkout/route.ts         ← Checkout Wompi
      whatsapp-webhook/route.ts       ← Autorespuesta WhatsApp (Evolution API)
    feed.xml/route.ts                 ← Feed XML Meta/TikTok/Google Shopping
    sitemap.ts                        ← Sitemap dinámico
    robots.ts
    layout.tsx                        ← WhatsAppFloat + ExitIntentPopup globales
    globals.css
  components/
    Header.tsx                        ← Con SearchBar integrada
    Footer.tsx
    BuyButton.tsx                     ← Botón WA con eventos GA4+Meta+TikTok
    ProductCard.tsx
    ProductGrid.tsx
    ExitIntentPopup.tsx               ← Popup exit intent con oferta envío gratis
    StickyBuyBar.tsx                  ← Barra sticky mobile en páginas de producto
    SearchBar.tsx                     ← Búsqueda client-side con debounce 300ms
    ProductReviews.tsx                ← Reviews estáticas con schema AggregateRating
    WhatsAppFloat.tsx                 ← Botón flotante WhatsApp (todas las páginas)
    pixels/                           ← GA, Meta Pixel, TikTok Pixel
    ui/                               ← PriceDisplay, StockBadge, UrgencyBadge, TrustBadges
  lib/
    dropi.ts                          ← Cliente API Dropi con paginación
    utils.ts                          ← formatCOP, buildWhatsappUrl, etc.
  types/
    product.ts
public/
  product-scores.json                 ← Scores L99 por categoría (ranking Kalodata x Dropi)
```
