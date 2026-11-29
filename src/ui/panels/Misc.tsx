import { useEffect, useState } from 'react'
import { PLACES } from '../../game/cityLayout'
import { profile } from '../../data/profile'
import { actions, FIXED_KEYS, KEY_PRESETS, useStore, type KeyAction } from '../../state/store'
import { CityMapCanvas } from '../Minimap'

const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`

const ACTIONS: { id: KeyAction; label: string }[] = [
  { id: 'up', label: 'Avancer (haut)' },
  { id: 'down', label: 'Reculer (bas)' },
  { id: 'left', label: 'Gauche' },
  { id: 'right', label: 'Droite' },
  { id: 'run', label: 'Courir (maintenir)' },
  { id: 'interact', label: 'Interagir, parler' },
]
// touches réservées : fermer les fenêtres, naviguer au clavier
const RESERVED = new Set([27, 9, 13])

/** Nom lisible d'une touche pressée. */
function keyLabel(e: KeyboardEvent) {
  if (e.key === ' ') return 'Espace'
  if (e.key === 'Shift') return 'Maj'
  if (e.key.length === 1) return e.key.toUpperCase()
  return e.key.replace('Arrow', '').replace('Control', 'Ctrl')
}

export function Controls() {
  const bindings = useStore((s) => s.bindings)
  const [listening, setListening] = useState<KeyAction | null>(null)

  useEffect(() => {
    if (!listening) return
    const onKey = (e: KeyboardEvent) => {
      // capture : la touche ne doit ni fermer la fenêtre ni déclencher un raccourci
      e.preventDefault()
      e.stopImmediatePropagation()
      if (e.key !== 'Escape' && !RESERVED.has(e.keyCode)) actions.bindKey(listening, { code: e.keyCode, label: keyLabel(e) })
      setListening(null)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [listening])

  const shortcuts: [string, string][] = [
    ['Clic', 'Interagir directement avec un objet ou un personnage'],
    ['J', 'Journal de missions et succès'],
    ['M', 'Carte'],
    ['T', 'Terminal'],
    ['R', 'Recruiter Mode : tout le portfolio sur une page'],
    ['Échap', 'Fermer une fenêtre, ouvrir le menu principal'],
  ]

  return (
    <div className="controls">
      <h3 className="subhead">Se déplacer</h3>
      <div className="chips" role="group" aria-label="Disposition du clavier">
        {KEY_PRESETS.map((p) => (
          <button
            key={p.id}
            className="chip"
            aria-pressed={JSON.stringify(p.bindings) === JSON.stringify(bindings)}
            onClick={() => actions.applyPreset(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <table className="keys">
        <tbody>
          {ACTIONS.map((a) => (
            <tr key={a.id}>
              <th scope="row">{a.label}</th>
              <td>
                {bindings[a.id].map((b) => (
                  <kbd key={b.code}>{b.label}</kbd>
                ))}
                {(FIXED_KEYS[a.id] ?? []).map((b) => (
                  <kbd key={b.code} className="kbd-fixed" title="Toujours active">
                    {b.label}
                  </kbd>
                ))}
              </td>
              <td className="keys-action">
                <button className="btn btn-ghost btn-small" onClick={() => setListening(a.id)} aria-label={`Modifier la touche : ${a.label}`}>
                  {listening === a.id ? 'Appuie sur une touche…' : 'Modifier'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">
        Les flèches et Espace fonctionnent toujours. Une touche attribuée à une action est retirée des autres. Échap annule la saisie. Réglage
        enregistré sur cet appareil.
      </p>

      <h3 className="subhead">Raccourcis</h3>
      <table className="keys">
        <tbody>
          {shortcuts.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">
                <kbd>{k}</kbd>
              </th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">Sur mobile : joystick en bas à gauche, bouton A pour interagir. Pousse le joystick au maximum pour courir.</p>

      <h3 className="subhead">Crédits</h3>
      <p className="small">
        Conception et développement : {profile.firstName}. Graphismes :{' '}
        <a href="https://kenney.nl/assets/roguelike-modern-city" target="_blank" rel="noreferrer">
          Kenney, Roguelike Modern City
        </a>{' '}
        et{' '}
        <a href="https://kenney.nl/assets/roguelike-characters" target="_blank" rel="noreferrer">
          Roguelike Characters
        </a>{' '}
        (CC0), animations de marche dérivées. Polices Pixelify Sans et Inter (SIL OFL). Moteur Phaser 3, interface React. Musique et sons
        synthétisés par le navigateur.
      </p>
    </div>
  )
}

export function MapPanel() {
  const zone = useStore((s) => s.zone)
  return (
    <div className="map-panel">
      <CityMapCanvas scale={8} area="city" className="map-big" />
      <ul className="district-list">
        {PLACES.map((p) => (
          <li key={p.id} style={{ '--d': hex(p.color) } as React.CSSProperties}>
            <span>
              <span className="district-name">{p.name}</span>
              <span className="muted small">
                {p.sub}
                {(p.id === 'house' && zone?.startsWith('wing')) || p.id === zone ? ' · tu es ici' : ''}
              </span>
            </span>
            <button className="btn btn-small" onClick={() => actions.teleport(p.id)}>
              Y aller
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Note({ arg }: { arg?: string }) {
  if (arg === 'teapot')
    return (
      <div className="terminal">
        <div className="t-accent">HTTP/1.1 418 I’m a teapot</div>
        <div className="t-out">Ce distributeur refuse de servir du café : il affirme être une théière.</div>
        <div className="t-out">Référence : RFC 2324, protocole HTCPCP, publiée le 1er avril 1998.</div>
      </div>
    )
  return null
}

export function Secret() {
  return (
    <div>
      <p className="callout">Salle des serveurs trouvée. Tu fais partie des visiteurs curieux.</p>
      <div className="terminal">
        <div className="t-accent">root@data-city:~# cat /etc/profil</div>
        {profile.altBio.map((l) => (
          <div key={l} className="t-out">
            {l}
          </div>
        ))}
      </div>
      <p className="muted">Si tu es arrivé jusqu’ici, tu as sans doute le goût du détail. Parlons-en :</p>
      <div className="row-actions">
        <button className="btn" onClick={() => actions.openPanel('contact')}>
          Me contacter
        </button>
      </div>
    </div>
  )
}
