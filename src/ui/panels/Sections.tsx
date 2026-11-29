import { useEffect, useState } from 'react'
import { Download, ExternalLink } from 'lucide-react'
import { certifications, cv, fullName, journey, profile, skills, type JourneyEntry, type SkillCategoryId } from '../../data/profile'
import { actions, type PanelId } from '../../state/store'
import { Portrait } from '../Portrait'

export const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`

function Goto({ panel, children }: { panel: PanelId; children: React.ReactNode }) {
  return (
    <button className="btn btn-ghost" onClick={() => actions.openPanel(panel)}>
      {children}
    </button>
  )
}

/* ---------------- Présentation ---------------- */
export function About() {
  return (
    <div className="about">
      <div className="about-id">
        <Portrait row={1} size={96} />
        <div>
          <p className="about-name">{fullName()}</p>
          <p className="muted">{profile.role}</p>
          <p className="muted">{profile.location}</p>
        </div>
      </div>
      <p className="callout">{profile.availability}</p>
      {profile.bio.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <div className="row-actions">
        <Goto panel="skills">Compétences</Goto>
        <Goto panel="projects">Projets</Goto>
        <Goto panel="journey">Parcours</Goto>
        <Goto panel="resume">CV</Goto>
        <Goto panel="contact">Contact</Goto>
      </div>
    </div>
  )
}

/* ---------------- Compétences ---------------- */
export function Skills({ arg }: { arg?: string }) {
  const initial: SkillCategoryId = arg === 'dev' || arg === 'tools' ? arg : 'data'
  const [tab, setTab] = useState<SkillCategoryId>(initial)
  const cat = skills.find((s) => s.id === tab)!
  return (
    <div>
      {arg === 'ml' && (
        <p className="callout">
          Laboratoire de Machine Learning : modèles supervisés étudiés en BUT Science des Données, toujours accompagnés d’une lecture critique des résultats.
        </p>
      )}
      <div className="tabs" role="tablist" aria-label="Catégories de compétences">
        {skills.map((s) => (
          <button key={s.id} role="tab" aria-selected={tab === s.id} className="tab" onClick={() => setTab(s.id)} data-autofocus={tab === s.id || undefined}>
            {s.title}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        <p className="muted">{cat.summary}</p>
        <ul className="skill-list">
          {cat.items.map((it) => (
            <li key={it.name} className={arg === 'ml' && it.name === 'Machine Learning' ? 'is-highlight' : ''}>
              <span className="skill-name">{it.name}</span>
              <span>{it.detail}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="row-actions">
        <Goto panel="certifications">Certifications</Goto>
        <Goto panel="projects">Voir les projets</Goto>
      </div>
    </div>
  )
}

export function Certifications() {
  if (!certifications.length)
    return (
      <div>
        <p>Aucune certification n’est listée pour le moment.</p>
        <p className="muted">Les compétences sont présentées au Data Lab et illustrées par les projets.</p>
        <div className="row-actions">
          <Goto panel="skills">Voir les compétences</Goto>
        </div>
        {import.meta.env.DEV && <p className="dev-note">Mode dev : ajoute tes certifications dans src/data/profile.ts (tableau certifications).</p>}
      </div>
    )
  return (
    <ul className="cert-list">
      {certifications.map((c) => (
        <li key={c.name}>
          <span className="skill-name">{c.name}</span>
          <span className="muted">
            {c.issuer}, {c.year}
          </span>
          {c.url && (
            <a href={c.url} target="_blank" rel="noreferrer">
              Vérifier <ExternalLink size={13} />
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

/* ---------------- Parcours ---------------- */
const KINDS: { id: JourneyEntry['kind'] | 'all'; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'formation', label: 'Formation' },
  { id: 'experience', label: 'Expériences' },
  { id: 'entrepreneuriat', label: 'Entrepreneuriat' },
  { id: 'engagement', label: 'Engagement' },
]

export function Journey({ arg }: { arg?: string }) {
  const [kind, setKind] = useState<string>(KINDS.some((k) => k.id === arg) ? arg! : 'all')
  const list = journey.filter((j) => kind === 'all' || j.kind === kind)
  return (
    <div>
      <div className="chips" role="group" aria-label="Filtrer le parcours">
        {KINDS.map((k) => {
          const n = k.id === 'all' ? journey.length : journey.filter((j) => j.kind === k.id).length
          return (
            <button key={k.id} className="chip" aria-pressed={kind === k.id} disabled={!n} onClick={() => setKind(k.id)}>
              {k.label} <span className="chip-count">{n}</span>
            </button>
          )
        })}
      </div>
      <ol className="timeline">
        {list.map((j) => (
          <li key={j.title}>
            <span className="timeline-period">{j.period}</span>
            <h3>{j.title}</h3>
            <p className="muted">{j.place}</p>
            <ul>
              {j.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <div className="row-actions">
        <Goto panel="certifications">Certifications</Goto>
        <Goto panel="resume">CV complet</Goto>
      </div>
    </div>
  )
}

/* ---------------- CV ---------------- */
/** Vérifie que le PDF existe vraiment (le serveur de dev renvoie index.html pour un fichier absent). */
export function useCvAvailable() {
  const [ok, setOk] = useState<boolean | null>(null)
  useEffect(() => {
    let alive = true
    fetch(asset(cv.file), { method: 'HEAD' })
      .then((r) => alive && setOk(r.ok && (r.headers.get('content-type') ?? '').includes('pdf')))
      .catch(() => alive && setOk(false))
    return () => {
      alive = false
    }
  }, [])
  return ok
}

export function Resume({ compact }: { compact?: boolean }) {
  const ok = useCvAvailable()
  const url = asset(cv.file)
  if (ok === null) return <p className="muted">Recherche du CV…</p>
  if (!ok)
    return (
      <div>
        <p>Le CV sera bientôt disponible ici en PDF.</p>
        {!compact && (
          <>
            <p className="muted">En attendant, toutes les informations sont réunies dans le Recruiter Mode.</p>
            <div className="row-actions">
              <button className="btn" onClick={() => actions.setRecruiter(true)}>
                Ouvrir le Recruiter Mode
              </button>
              <Goto panel="contact">Contact</Goto>
            </div>
          </>
        )}
        {import.meta.env.DEV && <p className="dev-note">Mode dev : dépose ton CV dans public/{cv.file}.</p>}
      </div>
    )
  return (
    <div className="resume">
      <div className="row-actions">
        <a className="btn" href={url} download={cv.downloadName}>
          <Download size={15} /> Télécharger le PDF
        </a>
        <a className="btn btn-ghost" href={url} target="_blank" rel="noreferrer">
          <ExternalLink size={15} /> Ouvrir dans un nouvel onglet
        </a>
      </div>
      {!compact && (
        <object className="resume-frame" data={url} type="application/pdf" aria-label="Aperçu du CV">
          <p>
            L’aperçu n’est pas disponible dans ce navigateur. <a href={url}>Ouvrir le CV</a>
          </p>
        </object>
      )}
    </div>
  )
}
