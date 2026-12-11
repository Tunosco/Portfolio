import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, Download, ExternalLink, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react'
import { projectCategories, projects, wings, type Project } from '../../data/projects'
import slides from '../../data/slides.json' // généré par tools/build_slides.py
import { actions, useStore } from '../../state/store'
import { asset } from './Sections'

type Deck = { title: string; dir: string; pages: number }

/** Visionneuse des documents du projet : une image par page, flèches du clavier ou boutons. */
function Slides({ decks, project }: { decks: Deck[]; project: string }) {
  const [d, setD] = useState(0)
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [full, setFull] = useState(false)
  const view = useRef<HTMLDivElement>(null)
  const deck = decks[d]
  const go = (n: number) => (setPage(Math.min(deck.pages, Math.max(1, n))), setZoom(1))
  const zoomBy = (k: number) => setZoom((z) => Math.min(4, Math.max(1, z + k)))
  const src = (n: number) => asset(`${deck.dir}/${String(n).padStart(2, '0')}.webp`)
  useEffect(() => {
    if (full) view.current?.focus()
  }, [full])

  // clic = zoom ×2 centré sur le point cliqué (ou retour à 100 %) ; clic maintenu = déplacer la page
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null)
  const anchor = useRef<{ fx: number; fy: number; cx: number; cy: number } | null>(null)
  useLayoutEffect(() => {
    const v = view.current
    const a = anchor.current
    anchor.current = null
    if (!v || !a) return
    const img = v.querySelector('img')!
    v.scrollLeft = img.offsetLeft + a.fx * img.offsetWidth - a.cx
    v.scrollTop = img.offsetTop + a.fy * img.offsetHeight - a.cy
  }, [zoom])
  const toggleZoom = (e: React.PointerEvent) => {
    const v = view.current!
    const r = v.querySelector('img')!.getBoundingClientRect()
    const box = v.getBoundingClientRect()
    anchor.current = { fx: (e.clientX - r.left) / r.width, fy: (e.clientY - r.top) / r.height, cx: e.clientX - box.left, cy: e.clientY - box.top }
    setZoom((z) => (z > 1 ? 1 : 2))
  }
  const pointer = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      const v = view.current!
      drag.current = { x: e.clientX, y: e.clientY, left: v.scrollLeft, top: v.scrollTop, moved: false }
      v.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: React.PointerEvent) => {
      const g = drag.current
      if (!g) return
      const dx = e.clientX - g.x
      const dy = e.clientY - g.y
      if (Math.abs(dx) + Math.abs(dy) > 4) g.moved = true
      view.current!.scrollLeft = g.left - dx
      view.current!.scrollTop = g.top - dy
    },
    // au toucher, le glissement natif fait défiler (pointercancel) ; un simple appui arrive ici
    onPointerUp: (e: React.PointerEvent) => {
      const g = drag.current
      drag.current = null
      if (e.pointerType === 'mouse' ? g && !g.moved : true) toggleZoom(e)
    },
  }

  const content = (
    <>
      {decks.length > 1 && (
        <div className="chips" role="group" aria-label="Choisir un document">
          {decks.map((x, i) => (
            <button key={x.dir} className="chip" aria-pressed={i === d} onClick={() => (setD(i), setPage(1), setZoom(1))}>
              {x.title} <span className="chip-count">{x.pages}</span>
            </button>
          ))}
        </div>
      )}
      <div
        ref={view}
        className={`slides-view${zoom > 1 ? ' is-zoomed' : ''}`}
        tabIndex={0}
        {...pointer}
        onKeyDown={(e) => {
          const act: Record<string, () => void> = {
            ArrowLeft: () => go(page - 1),
            ArrowRight: () => go(page + 1),
            '+': () => zoomBy(1),
            '=': () => zoomBy(1),
            '-': () => zoomBy(-1),
          }
          const fn = act[e.key]
          if (!fn) return
          e.preventDefault()
          fn()
        }}
      >
        <img
          src={src(page)}
          alt={`${deck.title}, page ${page} sur ${deck.pages}`}
          // fiche : pleine largeur ; plein écran : page entière visible, puis zoom en hauteur
          style={full ? (zoom > 1 ? { height: `${zoom * 100}%` } : { maxWidth: '100%', maxHeight: '100%', margin: 'auto' }) : { width: `${zoom * 100}%` }}
          draggable={false}
        />
        {page < deck.pages && <link rel="prefetch" href={src(page + 1)} />}
      </div>
      <div className="slides-nav">
        <button className="btn btn-ghost btn-small" onClick={() => go(page - 1)} disabled={page === 1} aria-label="Page précédente">
          <ChevronLeft size={15} />
        </button>
        <span aria-live="polite">
          {deck.title} · {page} / {deck.pages}
        </span>
        <button className="btn btn-ghost btn-small" onClick={() => go(page + 1)} disabled={page === deck.pages} aria-label="Page suivante">
          <ChevronRight size={15} />
        </button>
        <span className="slides-tools">
          <button className="btn btn-ghost btn-small" onClick={() => zoomBy(-1)} disabled={zoom === 1} aria-label="Dézoomer">
            <ZoomOut size={15} />
          </button>
          <span aria-live="polite">{zoom * 100} %</span>
          <button className="btn btn-ghost btn-small" onClick={() => zoomBy(1)} disabled={zoom === 4} aria-label="Zoomer">
            <ZoomIn size={15} />
          </button>
          <button className="btn btn-ghost btn-small" onClick={() => setFull(!full)} aria-pressed={full}>
            {full ? <Minimize2 size={15} /> : <Maximize2 size={15} />} {full ? 'Quitter le plein écran' : 'Plein écran'}
          </button>
        </span>
      </div>
    </>
  )
  // le plein écran sort du panneau (portail) pour couvrir toute la page, y compris sur iPhone
  return full ? (
    createPortal(
      <section
        className="slides slides-fullscreen"
        role="dialog"
        aria-modal="true"
        aria-label={`${deck.title}, plein écran`}
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return
          e.stopPropagation() // Échap quitte le plein écran sans fermer le panneau
          setFull(false)
        }}
      >
        {content}
      </section>,
      document.body,
    )
  ) : (
    <section className="slides" aria-label={`Documents du projet ${project}`}>
      {content}
    </section>
  )
}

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
      <p className="lead">{p.summary}</p>
      {p.id in slides && <Slides key={p.id} decks={slides[p.id as keyof typeof slides]} project={p.title} />}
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
      {p.image && (
        <img
          className="project-image"
          src={asset(p.image)}
          alt={`Capture du projet ${p.title}`}
          style={p.imageWidth ? { width: p.imageWidth } : undefined}
          loading="lazy"
        />
      )}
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
      {p.downloads && p.downloads.length > 0 && (
        <div className="row-actions">
          {p.downloads.map((file) => (
            <a key={file.url} className="btn btn-ghost" href={asset(file.url)} download>
              <Download size={15} /> {file.label}
            </a>
          ))}
        </div>
      )}
    </article>
  )
}

export function Projects({ arg }: { arg?: string }) {
  const [selected, setSelected] = useState<string | null>(arg && projects.some((p) => p.id === arg) ? arg : null)
  const [filter, setFilter] = useState<string>('Toutes')
  // Ouvert depuis un panneau extérieur : on reste sur ce lieu, sans boutons vers les autres panneaux.
  const fromBoard = arg === 'central' || !!arg?.startsWith('wing:')
  const [wing, setWing] = useState<string>(arg === 'central' ? 'central' : arg?.startsWith('wing:') ? arg.slice(5) : 'toutes')
  const wingInfo = wings.find((w) => w.id === wing)
  const centralProjects = projects.filter((x) => x.wing === 'universitaire' || x.wing === 'domaine')
  const seen = useStore((s) => s.progress.projects)

  useEffect(() => {
    if (selected) actions.viewProject(selected)
  }, [selected])

  const p = projects.find((x) => x.id === selected)
  if (p) return <ProjectDetail p={p} onBack={() => setSelected(null)} />

  const inRoom = projects.filter((x) => wing === 'toutes' || (wing === 'central' ? x.wing === 'universitaire' || x.wing === 'domaine' : x.wing === wing))
  // Catégories présentes dans la salle affichée seulement, comptées dans cette salle.
  const roomCats = projectCategories.filter((c) => inRoom.some((x) => x.categories.includes(c)))
  const cat = roomCats.find((c) => c === filter)
  const list = cat ? inRoom.filter((x) => x.categories.includes(cat)) : inRoom
  return (
    <div>
      {!fromBoard && (
        <div className="chips" role="group" aria-label="Filtrer par bâtiment">
          {[{ id: 'toutes', title: 'Tous les lieux' }, { id: 'central', title: 'Projets data et universitaires' }, ...wings].map((w) => (
            <button key={w.id} className="chip" aria-pressed={wing === w.id} onClick={() => setWing(w.id)}>
              {w.title} <span className="chip-count">{w.id === 'toutes' ? projects.length : w.id === 'central' ? centralProjects.length : projects.filter((x) => x.wing === w.id).length}</span>
            </button>
          ))}
        </div>
      )}
      {wing === 'central' && <p className="muted">Tous les projets liés à la data et à l’université sont réunis dans la salle centrale.</p>}
      {wingInfo && <p className="muted">{wingInfo.desc}</p>}
      {roomCats.length > 1 && (
        <div className="chips" role="group" aria-label="Filtrer par catégorie">
          {['Toutes', ...roomCats].map((c) => (
            <button key={c} className="chip" aria-pressed={(cat ?? 'Toutes') === c} onClick={() => setFilter(c)}>
              {c} <span className="chip-count">{c === 'Toutes' ? inRoom.length : inRoom.filter((x) => x.categories.includes(c as Project['categories'][number])).length}</span>
            </button>
          ))}
        </div>
      )}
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
        {projects.filter((x) => seen.includes(x.id)).length}/{projects.length} fiches consultées.
      </p>
    </div>
  )
}
