import { useEffect, useState } from 'react'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { projectCategories, projects, wings, type Project } from '../../data/projects'
import { actions, useStore } from '../../state/store'
import { asset } from './Sections'

export function ProjectDetail({ p, onBack }: { p: Project; onBack?: () => void }) {
  return (
    <article className="project-detail">
      {onBack && (
        <button className="link-back" onClick={onBack} data-autofocus>
          <ArrowLeft size={14} /> Tous les projets
        </button>
      )}
      <h3 className="project-title">{p.title}</h3>
      <p className="tags">
        {p.categories.map((c) => (
          <span key={c} className="tag">
            {c}
          </span>
        ))}
      </p>
      {p.image && <img className="project-image" src={asset(p.image)} alt={`Capture du projet ${p.title}`} loading="lazy" />}
      <p className="lead">{p.summary}</p>
      <dl className="facts">
        {p.problem && (
          <>
            <dt>Problématique</dt>
            <dd>{p.problem}</dd>
          </>
        )}
        {p.goals.length > 0 && (
          <>
            <dt>Objectifs</dt>
            <dd>
              <ul>
                {p.goals.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </dd>
          </>
        )}
        {p.stack.length > 0 && (
          <>
            <dt>Technologies</dt>
            <dd className="tags">
              {p.stack.map((s) => (
                <span key={s} className="tag tag-tech">
                  {s}
                </span>
              ))}
            </dd>
          </>
        )}
        {p.myRole && (
          <>
            <dt>Ma contribution</dt>
            <dd>{p.myRole}</dd>
          </>
        )}
        {p.results.length > 0 && (
          <>
            <dt>Résultats</dt>
            <dd>
              <ul>
                {p.results.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </dd>
          </>
        )}
      </dl>
      {(p.github || p.demo) && (
        <div className="row-actions">
          {p.demo && (
            <a className="btn" href={p.demo} target="_blank" rel="noreferrer">
              <ExternalLink size={15} /> Voir le site
            </a>
          )}
          {p.github && (
            <a className="btn btn-ghost" href={p.github} target="_blank" rel="noreferrer">
              <ExternalLink size={15} /> Code sur GitHub
            </a>
          )}
        </div>
      )}
      {import.meta.env.DEV && (!p.myRole || !p.results.length || !p.github) && (
        <p className="dev-note">Mode dev : champs vides dans src/data/projects.ts (contribution, résultats ou GitHub). Ils restent masqués pour les visiteurs.</p>
      )}
    </article>
  )
}

export function Projects({ arg }: { arg?: string }) {
  const [selected, setSelected] = useState<string | null>(arg && projects.some((p) => p.id === arg) ? arg : null)
  const [filter, setFilter] = useState<string>('Toutes')
  const [wing, setWing] = useState<string>(arg?.startsWith('wing:') ? arg.slice(5) : 'toutes')
  const wingInfo = wings.find((w) => w.id === wing)
  const centralProjects = projects.filter((x) => x.wing === 'universitaire' || x.wing === 'domaine')
  const seen = useStore((s) => s.progress.projects)

  useEffect(() => {
    if (selected) actions.viewProject(selected)
  }, [selected])

  const p = projects.find((x) => x.id === selected)
  if (p) return <ProjectDetail p={p} onBack={() => setSelected(null)} />

  const list = projects.filter(
    (x) =>
      (wing === 'toutes' || (wing === 'central' ? x.wing === 'universitaire' || x.wing === 'domaine' : x.wing === wing)) &&
      (filter === 'Toutes' || x.categories.includes(filter as Project['categories'][number])),
  )
  return (
    <div>
      <div className="chips" role="group" aria-label="Filtrer par bâtiment">
        {[{ id: 'toutes', title: 'Tous les lieux' }, { id: 'central', title: 'Projets data et universitaires' }, ...wings].map((w) => (
          <button key={w.id} className="chip" aria-pressed={wing === w.id} onClick={() => setWing(w.id)}>
            {w.title} <span className="chip-count">{w.id === 'toutes' ? projects.length : w.id === 'central' ? centralProjects.length : projects.filter((x) => x.wing === w.id).length}</span>
          </button>
        ))}
      </div>
      {wing === 'central' && <p className="muted">Tous les projets liés à la data et à l’université sont réunis dans la salle centrale.</p>}
      {wingInfo && <p className="muted">{wingInfo.desc}</p>}
      <div className="chips" role="group" aria-label="Filtrer par catégorie">
        {['Toutes', ...projectCategories].map((c) => {
          const n = c === 'Toutes' ? projects.length : projects.filter((x) => x.categories.includes(c as Project['categories'][number])).length
          return (
            <button key={c} className="chip" aria-pressed={filter === c} disabled={!n} onClick={() => setFilter(c)}>
              {c} <span className="chip-count">{n}</span>
            </button>
          )
        })}
      </div>
      <ul className="project-list">
        {list.length === 0 && <li className="muted">Aucun projet dans cette sélection pour le moment.</li>}
        {list.map((x) => (
          <li key={x.id}>
            <button className="project-row" onClick={() => setSelected(x.id)}>
              <span className="project-row-title">
                {x.title}
                {seen.includes(x.id) && <span className="seen">consulté</span>}
              </span>
              <span className="muted">{x.summary}</span>
              <span className="tags">
                {x.categories.map((c) => (
                  <span key={c} className="tag">
                    {c}
                  </span>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="muted small">
        {seen.length}/{projects.length} fiches consultées.
      </p>
    </div>
  )
}
