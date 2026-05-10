import { NextRequest, NextResponse } from 'next/server'

/**
 * WhatsApp Webhook — DropisStore
 *
 * Compatible con Evolution API v2 / Baileys (WhatsApp Business no oficial)
 *
 * Flujo:
 * 1. El cliente escribe al WhatsApp del negocio
 * 2. Evolution API reenvía el mensaje a este endpoint via POST
 * 3. El endpoint detecta si es un pedido nuevo (palabras clave)
 * 4. Si es pedido → envía confirmación automática al cliente
 * 5. Si el mensaje incluye datos de envío → intenta crear pedido en Dropi
 *
 * Setup: ver dropistore/SETUP.md sección "WhatsApp Webhook"
 */

// ──────────────────────────────────────────────
// Tipos
// ──────────────────────────────────────────────
interface EvolutionWebhookPayload {
  event: string
  instance: string
  data: {
    key: {
      remoteJid: string
      fromMe: boolean
      id: string
    }
    pushName?: string
    message?: {
      conversation?: string
      extendedTextMessage?: { text: string }
      buttonsResponseMessage?: { selectedDisplayText?: string }
    }
    messageTimestamp?: number
  }
}

interface ParsedMessage {
  from: string
  name: string
  text: string
  timestamp: number
  isFromMe: boolean
}

// ──────────────────────────────────────────────
// Utilidades
// ──────────────────────────────────────────────
function extractText(payload: EvolutionWebhookPayload): string {
  const msg = payload.data?.message
  if (!msg) return ''
  return (
    msg.conversation ??
    msg.extendedTextMessage?.text ??
    msg.buttonsResponseMessage?.selectedDisplayText ??
    ''
  ).trim()
}

function parsePhoneNumber(jid: string): string {
  return jid.replace('@s.whatsapp.net', '').replace('@g.us', '')
}

function isOrderIntent(text: string): boolean {
  const lower = text.toLowerCase()
  const keywords = [
    'quiero comprar',
    'quiero pedir',
    'quiero el',
    'quiero la',
    'comprar',
    'pedir',
    'precio',
    'cuánto cuesta',
    'cuanto cuesta',
    'envío',
    'disponible',
    'stock',
    'pedido',
    'me interesa',
  ]
  return keywords.some((kw) => lower.includes(kw))
}

function isShippingDataMessage(text: string): boolean {
  const lower = text.toLowerCase()
  return (
    (lower.includes('nombre') || lower.includes('dirección') || lower.includes('direccion')) &&
    (lower.includes('ciudad') || lower.includes('barrio') || lower.includes('telefono'))
  )
}

// ──────────────────────────────────────────────
// Mensajes de respuesta automática
// ──────────────────────────────────────────────
const WELCOME_MESSAGE = `¡Hola! 👋 Gracias por escribirnos.

Somos *DropisStore* — tu tienda de productos con envío a toda Colombia 🇨🇴

¿En qué puedo ayudarte?

1️⃣ Ver catálogo → dropistore.co/productos
2️⃣ Consultar disponibilidad de un producto
3️⃣ Hacer un pedido
4️⃣ Rastrear mi pedido

Escríbeme qué necesitas 😊`

const ORDER_INTENT_MESSAGE = `¡Perfecto! 🎉 Me alegra que quieras hacer tu pedido.

Para procesarlo necesito los siguientes datos:

📦 *Datos de envío:*
• Nombre completo
• Dirección exacta (calle, número, barrio)
• Ciudad y departamento
• Teléfono de contacto
• Producto que deseas pedir

Una vez reciba estos datos, confirmo disponibilidad y te envío el total a pagar. ⚡`

const CONFIRM_RECEIVED_MESSAGE = `✅ *¡Datos recibidos!*

Estoy verificando disponibilidad y preparando tu pedido. En los próximos *15 minutos* te confirmo:

• ✔️ Disponibilidad del producto
• 📦 Número de guía de envío
• 💰 Total a pagar (incluye envío gratis)

*Métodos de pago aceptados:*
• 💳 Wompi (tarjeta/PSE/Nequi)
• 💵 Contra entrega (ciudades principales)
• 🏦 Consignación bancaria

¡Gracias por preferirnos! 🇨🇴`

const AFTER_HOURS_MESSAGE = `Hola! 👋 Gracias por escribirnos.

Nuestro horario de atención es de *lunes a sábado de 8am a 8pm*.

Tu mensaje ha sido registrado y te responderemos a primera hora del día hábil siguiente.

Mientras tanto, puedes explorar nuestro catálogo en:
👉 dropistore.co/productos

¡Hasta pronto! 😊`

// ──────────────────────────────────────────────
// Verificar horario de atención
// ──────────────────────────────────────────────
function isBusinessHours(): boolean {
  const now = new Date()
  // Colombia timezone = UTC-5
  const colombiaTime = new Date(now.getTime() - 5 * 60 * 60 * 1000)
  const day = colombiaTime.getUTCDay() // 0=Sun, 1=Mon, ..., 6=Sat
  const hour = colombiaTime.getUTCHours()

  // Lunes (1) a Sábado (6), 8am-8pm
  return day >= 1 && day <= 6 && hour >= 8 && hour < 20
}

// ──────────────────────────────────────────────
// Enviar mensaje via Evolution API
// ──────────────────────────────────────────────
async function sendWhatsAppMessage(to: string, text: string): Promise<boolean> {
  const evolutionUrl = process.env.EVOLUTION_API_URL
  const evolutionKey = process.env.EVOLUTION_API_KEY
  const instanceName = process.env.EVOLUTION_INSTANCE || 'dropistore'

  if (!evolutionUrl || !evolutionKey) {
    console.warn('[WhatsApp] Evolution API not configured. Skipping message send.')
    return false
  }

  try {
    const res = await fetch(`${evolutionUrl}/message/sendText/${instanceName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: evolutionKey,
      },
      body: JSON.stringify({
        number: to,
        textMessage: { text },
        options: {
          delay: 1200,
          presence: 'composing',
        },
      }),
    })

    if (!res.ok) {
      console.error('[WhatsApp] Error sending message:', await res.text())
      return false
    }

    return true
  } catch (err) {
    console.error('[WhatsApp] Error:', err)
    return false
  }
}

// ──────────────────────────────────────────────
// Registrar en log (para auditoría)
// ──────────────────────────────────────────────
async function logInteraction(
  type: string,
  from: string,
  name: string,
  message: string
): Promise<void> {
  // En producción: guardar en DB, Airtable o Google Sheets
  // Por ahora, solo console.log
  console.log(`[WA-Log] ${new Date().toISOString()} | ${type} | ${from} (${name}) | "${message.slice(0, 100)}"`)
}

// ──────────────────────────────────────────────
// POST handler principal
// ──────────────────────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    // Verificar token secreto (Evolution API lo envía en header)
    const webhookSecret = process.env.WHATSAPP_WEBHOOK_SECRET
    const authHeader = req.headers.get('authorization') ?? ''

    if (webhookSecret && !authHeader.includes(webhookSecret)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = (await req.json()) as EvolutionWebhookPayload

    // Solo procesar mensajes entrantes de texto
    if (body.event !== 'messages.upsert') {
      return NextResponse.json({ ok: true, skipped: 'non-message event' })
    }

    const { data } = body

    // Ignorar mensajes propios
    if (data.key.fromMe) {
      return NextResponse.json({ ok: true, skipped: 'own message' })
    }

    // Ignorar grupos
    if (data.key.remoteJid.includes('@g.us')) {
      return NextResponse.json({ ok: true, skipped: 'group message' })
    }

    const parsed: ParsedMessage = {
      from: parsePhoneNumber(data.key.remoteJid),
      name: data.pushName ?? 'Cliente',
      text: extractText(body),
      timestamp: data.messageTimestamp ?? Date.now(),
      isFromMe: false,
    }

    if (!parsed.text) {
      return NextResponse.json({ ok: true, skipped: 'empty message' })
    }

    // Log
    await logInteraction('INCOMING', parsed.from, parsed.name, parsed.text)

    // ── Lógica de respuesta automática ──
    let responseText: string | null = null

    if (!isBusinessHours()) {
      // Fuera de horario
      responseText = AFTER_HOURS_MESSAGE
    } else if (isShippingDataMessage(parsed.text)) {
      // Cliente ya envió datos de envío → confirmar recepción
      responseText = CONFIRM_RECEIVED_MESSAGE
      // TODO: parsear datos y crear pedido en Dropi API
    } else if (isOrderIntent(parsed.text)) {
      // Cliente quiere comprar → solicitar datos
      responseText = ORDER_INTENT_MESSAGE
    } else if (parsed.text.length < 30) {
      // Mensaje corto (saludo) → bienvenida
      responseText = WELCOME_MESSAGE
    }

    if (responseText) {
      const sent = await sendWhatsAppMessage(parsed.from, responseText)
      await logInteraction('OUTGOING', parsed.from, parsed.name, responseText)

      return NextResponse.json({ ok: true, responded: sent })
    }

    return NextResponse.json({ ok: true, message: 'No auto-response triggered' })
  } catch (err) {
    console.error('[WhatsApp Webhook] Error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ──────────────────────────────────────────────
// GET handler — health check
// ──────────────────────────────────────────────
export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: 'ok',
    service: 'WhatsApp Webhook — DropisStore',
    timestamp: new Date().toISOString(),
    businessHours: isBusinessHours(),
  })
}
