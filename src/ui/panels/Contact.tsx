import { useState } from 'react'
import { ExternalLink, Mail, Send } from 'lucide-react'
import { links } from '../../data/profile'

const missing = (what: string) =>
  import.meta.env.DEV ? `À configurer dans src/data/profile.ts (${what})` : 'Bientôt disponible'

export function ContactLinks({ focus }: { focus?: string }) {
  const items = [
    { id: 'email', label: 'E-mail', value: links.email, href: links.email ? `mailto:${links.email}` : null, icon: <Mail size={16} /> },
    { id: 'linkedin', label: 'LinkedIn', value: links.linkedin?.replace(/^https?:\/\/(www\.)?/, ''), href: links.linkedin, icon: <ExternalLink size={16} /> },
    { id: 'github', label: 'GitHub', value: links.github?.replace(/^https?:\/\/(www\.)?/, ''), href: links.github, icon: <ExternalLink size={16} /> },
  ]
  return (
    <ul className="contact-links">
      {items.map((it) => (
        <li key={it.id} className={focus === it.id ? 'is-highlight' : ''}>
          <span className="contact-label">{it.label}</span>
          {it.href ? (
            <a href={it.href} target={it.id === 'email' ? undefined : '_blank'} rel="noreferrer" data-autofocus={focus === it.id || undefined}>
              {it.icon} {it.value}
            </a>
          ) : (
            <span className="muted">{missing(it.label)}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * Formulaire : envoi réel si `links.formEndpoint` est configuré (Formspree, Getform…),
 * sinon ouverture du client mail pré-rempli. Aucun envoi simulé.
 */
export function ContactForm() {
  const [f, setF] = useState({ name: '', email: '', message: '', website: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const canSend = !!links.formEndpoint || !!links.email

  const validate = () => {
    const e: Record<string, string> = {}
    if (f.name.trim().length < 2) e.name = 'Indiquez votre nom.'
    if (!EMAIL_RE.test(f.email.trim())) e.email = 'Adresse e-mail invalide.'
    if (f.message.trim().length < 10) e.message = 'Le message doit faire au moins 10 caractères.'
    if (f.message.length > 3000) e.message = 'Le message est trop long (3000 caractères max).'
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (f.website) return // champ piège anti-robots
    if (!validate()) return
    if (links.formEndpoint) {
      setStatus('sending')
      try {
        const r = await fetch(links.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: f.name.trim(), email: f.email.trim(), message: f.message.trim(), website: f.website }),
        })
        setStatus(r.ok ? 'sent' : 'error')
        if (r.ok) setF({ name: '', email: '', message: '', website: '' })
      } catch {
        setStatus('error')
      }
      return
    }
    const body = `${f.message.trim()}\n\n${f.name.trim()} (${f.email.trim()})`
    window.location.href = `mailto:${links.email}?subject=${encodeURIComponent('Contact depuis Data City')}&body=${encodeURIComponent(body)}`
  }

  const field = (key: 'name' | 'email' | 'message', label: string, type = 'text') => (
    <label className="field">
      <span>{label}</span>
      {key === 'message' ? (
        <textarea rows={5} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} aria-invalid={!!errors[key]} required />
      ) : (
        <input type={type} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} aria-invalid={!!errors[key]} required autoComplete={key} />
      )}
      {errors[key] && <span className="field-error">{errors[key]}</span>}
    </label>
  )

  if (!canSend)
    return (
      <p className="muted">
        Le formulaire sera actif dès que l’adresse de contact sera publiée.
        {import.meta.env.DEV && ' (Mode dev : renseigne links.email ou links.formEndpoint.)'}
      </p>
    )

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      {field('name', 'Votre nom')}
      {field('email', 'Votre e-mail', 'email')}
      {field('message', 'Message')}
      <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} aria-hidden="true" />
      <button className="btn" type="submit" disabled={status === 'sending'}>
        <Send size={15} /> {links.formEndpoint ? (status === 'sending' ? 'Envoi…' : 'Envoyer') : 'Préparer l’e-mail'}
      </button>
      {!links.formEndpoint && <p className="muted small">Le bouton ouvre votre logiciel de messagerie avec le message pré-rempli.</p>}
      {links.formEndpoint && (
        <p className="muted small">
          Votre nom, votre e-mail et votre message me sont transmis par e-mail (service d’envoi Brevo) et servent uniquement à vous répondre. Ils ne sont pas
          enregistrés sur ce site.
        </p>
      )}
      <p role="status" className="small">
        {status === 'sent' && 'Message envoyé. Merci !'}
        {status === 'error' && 'L’envoi a échoué. Réessayez ou écrivez directement par e-mail.'}
      </p>
    </form>
  )
}

export function Contact({ arg }: { arg?: string }) {
  return (
    <div className="contact">
      <p>Une question, une offre de stage, un projet ? Voici comment me joindre.</p>
      <ContactLinks focus={arg} />
      <h3 className="subhead">Envoyer un message</h3>
      <ContactForm />
    </div>
  )
}
