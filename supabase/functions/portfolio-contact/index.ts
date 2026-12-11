// Fonction Supabase (Deno) : reçoit le formulaire de contact du portfolio et l'envoie par Brevo.
// La clé Brevo reste côté serveur (secret BREVO_API_KEY), jamais dans le navigateur.
// Déployée dans le projet Supabase ppstrndobsdymoeenyns sous le nom portfolio-contact.

const ORIGINS = ['https://tunosco.github.io', 'http://localhost:3000']
// Expéditeur : adresse vérifiée dans Brevo (expéditeur « Portfolio Data City »). Destinataire : l'adresse déjà publique du portfolio.
const FROM = 'gabriel.prevost06@gmail.com'
const TO = 'gabriel.prevost06@gmail.com'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// Limite de débit : 5 messages par adresse IP sur 10 minutes.
// shortcut: compteur en mémoire, remis à zéro quand Supabase recycle l'instance ; passer par une table si le spam persiste
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()
const tooMany = (ip: string) => {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > MAX_PER_WINDOW
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? ''
  const cors = {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type, accept',
    Vary: 'Origin',
  }
  const reply = (status: number, body: object) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })
  if (req.method !== 'POST') return reply(405, { error: 'POST uniquement' })
  if (!ORIGINS.includes(origin)) return reply(403, { error: 'Origine refusée' })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'inconnue'
  if (tooMany(ip)) return reply(429, { error: 'Trop de messages, réessayez plus tard' })

  let data: { name?: unknown; email?: unknown; message?: unknown; website?: unknown }
  try {
    data = await req.json()
  } catch {
    return reply(400, { error: 'JSON invalide' })
  }
  // champ piège rempli = robot : on répond « ok » sans rien envoyer pour ne pas lui indiquer le filtre
  if (String(data.website ?? '') !== '') return reply(200, { ok: true })
  const name = String(data.name ?? '').trim()
  const email = String(data.email ?? '').trim()
  const message = String(data.message ?? '').trim()
  // mêmes règles que le formulaire (src/ui/panels/Contact.tsx), revérifiées ici car le client n'est pas fiable
  if (name.length < 2 || name.length > 100 || !EMAIL_RE.test(email) || email.length > 200 || message.length < 10 || message.length > 3000)
    return reply(400, { error: 'Champs invalides' })

  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': Deno.env.get('BREVO_API_KEY') ?? '', 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Portfolio Data City', email: FROM },
      to: [{ email: TO }],
      replyTo: { email, name },
      subject: `Contact depuis Data City : ${name}`,
      textContent: `${message}\n\n${name} <${email}>`,
    }),
  })
  if (!r.ok) {
    console.error('Brevo', r.status, await r.text())
    return reply(502, { error: 'Envoi impossible' })
  }
  return reply(200, { ok: true })
})
