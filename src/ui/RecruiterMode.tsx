import { useEffect, useRef } from 'react'
import { ArrowLeft } from 'lucide-react'
import { fullName, journey, profile, skills } from '../data/profile'
import { projects, wings } from '../data/projects'
import { actions } from '../state/store'
import { ContactForm, ContactLinks } from './panels/Contact'
import { ProjectDetail } from './panels/Projects'
import { Resume } from './panels/Sections'
import { Portrait } from './Portrait'

const SECTIONS = [
  ['presentation', 'Présentation'],
  ['competences', 'Compétences'],
  ['projets', 'Projets'],
  ['formation', 'Formation'],
  ['experiences', 'Expériences et engagements'],
  ['cv', 'CV'],
  ['contact', 'Contact'],
] as const

/** Version classique du portfolio : lisible, rapide, sans gameplay. */
export function RecruiterMode() {
  const top = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    top.current?.focus()
  }, [])
  const formation = journey.filter((j) => j.kind === 'formation')
  const others = journey.filter((j) => j.kind !== 'formation')

  return (
    <div className="recruiter" role="dialog" aria-modal="true" aria-labelledby="rec-title">
      <aside className="rec-nav">
        <button className="btn btn-ghost" onClick={() => actions.setRecruiter(false)}>
          <ArrowLeft size={15} /> Retour à la ville
        </button>
        <nav aria-label="Sections">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#rec-${id}`}>
              {label}
            </a>
          ))}
        </nav>
      </aside>
      <main className="rec-main">
        <section id="rec-presentation" className="rec-section">
          <div className="rec-head">
            <Portrait row={1} size={80} />
            <div>
              <h1 id="rec-title" ref={top} tabIndex={-1}>
                {fullName()}
              </h1>
              <p className="lead">{profile.role}</p>
              <p className="muted">{profile.location}</p>
            </div>
          </div>
          <p className="callout">{profile.availability}</p>
          {profile.bio.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>

        <section id="rec-competences" className="rec-section">
          <h2>Compétences</h2>
          <div className="rec-skills">
            {skills.map((s) => (
              <div key={s.id}>
                <h3>{s.title}</h3>
                <ul className="skill-list">
                  {s.items.map((i) => (
                    <li key={i.name}>
                      <span className="skill-name">{i.name}</span>
                      <span>{i.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="rec-projets" className="rec-section">
          <h2>Projets</h2>
          {wings.map((w) => {
            const list = projects.filter((p) => p.wing === w.id)
            if (!list.length) return null
            return (
              <div key={w.id} className="rec-wing">
                <h3 className="rec-wing-title">{w.title}</h3>
                {list.map((p) => (
                  <ProjectDetail key={p.id} p={p} />
                ))}
              </div>
            )
          })}
        </section>

        <section id="rec-formation" className="rec-section">
          <h2>Formation</h2>
          <Timeline items={formation} />
        </section>

        <section id="rec-experiences" className="rec-section">
          <h2>Expériences et engagements</h2>
          <Timeline items={others} />
        </section>

        <section id="rec-cv" className="rec-section">
          <h2>CV</h2>
          <Resume compact />
        </section>

        <section id="rec-contact" className="rec-section">
          <h2>Contact</h2>
          <ContactLinks />
          <ContactForm />
        </section>
        <footer className="rec-credits muted small">
          Graphismes : Kenney (Roguelike Modern City, Roguelike Characters), CC0. Polices Pixelify Sans et Inter. Moteur Phaser 3, interface
          React. Musique et sons générés par le navigateur.
        </footer>
      </main>
    </div>
  )
}

function Timeline({ items }: { items: typeof journey }) {
  return (
    <ol className="timeline">
      {items.map((j) => (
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
  )
}
