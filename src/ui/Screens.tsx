import { useEffect, useRef } from 'react'
import { fullName, profile } from '../data/profile'
import { actions, useStore } from '../state/store'

/** Menu principal, affiché au-dessus de la ville qui tourne en fond. */
export function MainMenu() {
  const sound = useStore((s) => s.sound)
  const started = useStore((s) => s.progress.introSeen)
  const first = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    first.current?.focus()
  }, [])

  return (
    <div className="screen" role="dialog" aria-modal="true" aria-labelledby="menu-title">
      <div className="menu">
        <p className="menu-kicker">Le portfolio jouable de {fullName()}</p>
        <h1 id="menu-title" className="menu-title">
          DATA CITY
        </h1>
        <p className="menu-sub">{profile.tagline}</p>
        <nav className="menu-list" aria-label="Menu principal">
          {started ? (
            <>
              <button ref={first} className="menu-item is-primary" onClick={() => actions.continueGame()}>
                Continuer l’exploration
              </button>
              <button className="menu-item" onClick={() => actions.startNewGame()}>
                Nouvelle partie
              </button>
            </>
          ) : (
            <button ref={first} className="menu-item is-primary" onClick={() => actions.startNewGame()}>
              Nouvelle partie
            </button>
          )}
          <button className="menu-item" onClick={() => actions.menuShortcut('projects')}>
            Voir directement les projets
          </button>
          <button className="menu-item" onClick={() => actions.menuShortcut('resume')}>
            Consulter mon CV
          </button>
          <button className="menu-item" onClick={() => actions.menuShortcut('contact')}>
            Me contacter
          </button>
          <button className="menu-item" onClick={() => actions.setSound(!sound)} aria-pressed={sound}>
            Son : {sound ? 'activé' : 'coupé'}
          </button>
          <button className="menu-item" onClick={() => actions.menuShortcut('controls')}>
            Commandes
          </button>
          <button className="menu-item is-recruiter" onClick={() => actions.setRecruiter(true)}>
            Mode recruteur : tout sur une page, sans jouer
          </button>
        </nav>
        <p className="menu-foot">
          Graphismes : Kenney (CC0). Musique et sons générés par le navigateur. {started ? 'Progression sauvegardée sur cet appareil.' : ''}
        </p>
      </div>
    </div>
  )
}

export function Intro() {
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    btn.current?.focus()
  }, [])
  return (
    <div className="screen" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="intro">
        <h1 id="intro-title" className="intro-title">
          Bienvenue dans Data City.
        </h1>
        <p className="intro-lead">Une ville, plusieurs projets, des données à explorer.</p>
        <p>Parcours les différents quartiers pour découvrir mon univers, mes compétences et mes réalisations.</p>
        <ul className="intro-keys">
          <li>
            <kbd>ZQSD</kbd> <kbd>WASD</kbd> <kbd>flèches</kbd> se déplacer, <kbd>Maj</kbd> courir
          </li>
          <li>
            <kbd>E</kbd> ou <kbd>Espace</kbd> interagir, ou clic sur un objet
          </li>
          <li>
            <kbd>J</kbd> journal de missions, <kbd>M</kbd> carte, <kbd>Échap</kbd> menu
          </li>
          <li>Les touches se changent dans le panneau Commandes, en haut à droite.</li>
        </ul>
        <button ref={btn} className="btn btn-large" onClick={() => actions.startExploring()}>
          Commencer l’exploration
        </button>
      </div>
    </div>
  )
}

export function Congrats() {
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    btn.current?.focus()
  }, [])
  return (
    <div className="screen" role="dialog" aria-modal="true" aria-labelledby="congrats-title">
      <div className="intro">
        <h1 id="congrats-title" className="intro-title">
          Exploration terminée
        </h1>
        <p className="intro-lead">Tu as visité toutes les sections de Data City. Merci d’avoir pris le temps.</p>
        <p>Des succès secrets restent peut-être à trouver. Et si tu veux en discuter, le centre de communication est ouvert.</p>
        <div className="row-actions">
          <button
            ref={btn}
            className="btn"
            onClick={() => {
              actions.closeCongrats()
              actions.openPanel('contact')
            }}
          >
            Me contacter
          </button>
          <button className="btn btn-ghost" onClick={() => actions.closeCongrats()}>
            Continuer à explorer
          </button>
        </div>
      </div>
    </div>
  )
}

export function Toasts() {
  const toasts = useStore((s) => s.toasts)
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <span className="toast-title">{t.title}</span>
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  )
}
