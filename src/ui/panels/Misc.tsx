import { useEffect, useState } from 'react'
import { Code, Gamepad2, HandHeart, Lightbulb, Mountain, Tent } from 'lucide-react'
import { PLACES } from '../../game/cityLayout'
import { BOTTOMS, DEFAULT_AVATAR, GLASSES, HAIR_STYLES, HATS, PALETTE, PALETTE_COLS, SEXES, SKINS, TOPS, type Avatar } from '../../game/avatar'
import { profile } from '../../data/profile'
import { actions, FIXED_KEYS, KEY_PRESETS, useStore, type KeyAction } from '../../state/store'
import { CityMapCanvas } from '../Minimap'
import { AvatarPortrait, Portrait } from '../Portrait'

const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`

const ACTIONS: { id: KeyAction; label: string }[] = [
  { id: 'up', label: 'Avancer (haut)' },
  { id: 'down', label: 'Reculer (bas)' },
  { id: 'left', label: 'Gauche' },
  { id: 'right', label: 'Droite' },
  { id: 'run', label: 'Marcher (maintenir)' },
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
    ['J', 'Succès'],
    ['M', 'Carte'],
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
                  {listening === a.id ? 'Appuyez sur une touche…' : 'Modifier'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">
        Les flèches et Espace fonctionnent toujours. Pour interagir avec un objet, cliquez dessus, ou approchez-vous et appuyez sur la
        touche d'interaction. Une touche attribuée à une action est retirée des autres. Échap annule la saisie. Réglage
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
      <p className="muted small">Sur mobile : joystick en bas à gauche, bouton A pour interagir (il apparaît à droite près d’un objet ou d’un personnage). Poussez à peine le joystick pour marcher.</p>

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
                {(p.id === 'house' && zone?.startsWith('wing')) || p.id === zone ? ' · vous êtes ici' : ''}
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

const css = (c: number[]) => `rgb(${c.join(',')})`
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
type ColorField = 'hairColor' | 'beardColor' |'topColor' | 'bottomColor' | 'shoes' | 'hatColor' | 'scarfColor'

/** Une ligne de choix : boutons texte, ou pastilles de couleur si `color` est donné. */
function Choice<T extends { id: string; name: string }>({ label, field, options, color }: { label: string; field: keyof Avatar; options: T[]; color?: (o: T) => string }) {
  const value = useStore((s) => s.avatar[field])
  return (
    <>
      <h3 className="subhead">{label}</h3>
      <div className="chips" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.id}
            className={color ? 'chip swatch' : 'chip'}
            style={color ? { background: color(o) } : undefined}
            aria-pressed={value === o.id}
            aria-label={color ? o.name : undefined}
            title={color ? o.name : undefined}
            onClick={() => actions.setAvatar({ [field]: o.id })}
          >
            {color ? null : o.name}
          </button>
        ))}
      </div>
    </>
  )
}

/** Choix oui / non (barbe, écharpe). */
function Toggle({ label, field, yes, no }: { label: string; field: 'beard' | 'scarf'; yes: string; no: string }) {
  const value = useStore((s) => s.avatar[field])
  return (
    <>
      <h3 className="subhead">{label}</h3>
      <div className="chips" role="group" aria-label={label}>
        {[false, true].map((on) => (
          <button key={String(on)} className="chip" aria-pressed={value === on} onClick={() => actions.setAvatar({ [field]: on })}>
            {on ? yes : no}
          </button>
        ))}
      </div>
    </>
  )
}

const SHORT_ROW = 6 // replié, le nuancier ne montre que la 7e ligne (teintes franches)

/** Nuancier (teintes en colonnes, du clair au foncé en lignes) : un seul arrêt de tabulation, flèches pour se déplacer. */
function ColorGrid({ label, field }: { label: string; field: ColorField }) {
  const value = useStore((s) => s.avatar[field])
  const [open, setOpen] = useState(false)
  const shown = open ? PALETTE : PALETTE.slice(SHORT_ROW * PALETTE_COLS, (SHORT_ROW + 1) * PALETTE_COLS)
  const current = shown.findIndex((c) => c.hex === value)
  const focusable = current < 0 ? 0 : current
  const set = (hex: string) => actions.setAvatar({ [field]: hex })
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -PALETTE_COLS, ArrowDown: PALETTE_COLS } as Record<string, number>)[e.key]
    if (!step) return
    e.preventDefault()
    const next = clamp(focusable + step, 0, shown.length - 1)
    set(shown[next].hex)
    ;(e.currentTarget.children[next] as HTMLButtonElement).focus()
  }
  return (
    <>
      <h3 className="subhead">{label}</h3>
      <div className="palette" role="radiogroup" aria-label={label} style={{ '--cols': PALETTE_COLS } as React.CSSProperties} onKeyDown={onKey}>
        {shown.map((c, i) => (
          <button
            key={c.name}
            role="radio"
            aria-checked={i === current}
            tabIndex={i === focusable ? 0 : -1}
            aria-label={c.name}
            title={c.name}
            style={{ background: c.hex }}
            onClick={() => set(c.hex)}
          />
        ))}
      </div>
      <div className="palette-actions">
        <button className="btn btn-ghost btn-small" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Voir moins' : 'Voir plus de nuances'}
        </button>
        <label className="palette-custom small">
          Autre couleur <input type="color" value={value} onChange={(e) => set(e.target.value)} />
        </label>
      </div>
    </>
  )
}

const WARDROBE_TABS = [
  { id: 'corps', name: 'Corps' },
  { id: 'cheveux', name: 'Cheveux' },
  { id: 'haut', name: 'Haut' },
  { id: 'bas', name: 'Bas' },
  { id: 'accessoires', name: 'Accessoires' },
] as const
type WardrobeTab = (typeof WARDROBE_TABS)[number]['id']

function WardrobeSection({ tab }: { tab: WardrobeTab }) {
  const avatar = useStore((s) => s.avatar)
  switch (tab) {
    case 'corps':
      return (
        <>
          <Choice label="Sexe" field="sex" options={SEXES} />
          <Choice label="Peau" field="skin" options={SKINS} color={(o) => css(o.S)} />
        </>
      )
    case 'cheveux':
      return (
        <>
          <Choice label="Coupe" field="hair" options={HAIR_STYLES} />
          <Toggle label="Barbe" field="beard" yes="Avec" no="Sans" />
          <ColorGrid label="Couleur des cheveux" field="hairColor" />
          {avatar.beard && <ColorGrid label="Couleur de la barbe" field="beardColor" />}
        </>
      )
    case 'haut':
      return (
        <>
          <Choice label="Type de haut" field="top" options={TOPS} />
          <ColorGrid label={avatar.bottom === 'robe' ? 'Couleur du haut et de la robe' : 'Couleur du haut'} field="topColor" />
        </>
      )
    case 'bas':
      return (
        <>
          <Choice label="Type de bas" field="bottom" options={BOTTOMS} />
          {avatar.bottom === 'robe' ? <p className="muted small">La robe prend la couleur du haut.</p> : <ColorGrid label="Couleur du bas" field="bottomColor" />}
          <ColorGrid label="Chaussures" field="shoes" />
        </>
      )
    case 'accessoires':
      return (
        <>
          <Choice label="Couvre-chef" field="hat" options={HATS} />
          {avatar.hat !== 'aucun' && <ColorGrid label="Couleur du couvre-chef" field="hatColor" />}
          <Choice label="Lunettes" field="glasses" options={GLASSES} />
          <Toggle label="Écharpe" field="scarf" yes="Avec" no="Sans" />
          {avatar.scarf && <ColorGrid label="Couleur de l’écharpe" field="scarfColor" />}
        </>
      )
  }
}

export function Wardrobe() {
  const avatar = useStore((s) => s.avatar)
  const [tab, setTab] = useState<WardrobeTab>('corps')
  // onglets verticaux : flèches haut / bas pour passer de l'un à l'autre (motif ARIA des onglets)
  const onTabKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const i = (WARDROBE_TABS.findIndex((t) => t.id === tab) + step + WARDROBE_TABS.length) % WARDROBE_TABS.length
    setTab(WARDROBE_TABS[i].id)
    ;(e.currentTarget.children[i] as HTMLButtonElement).focus()
  }
  return (
    <div className="wardrobe">
      <div className="wardrobe-preview">
        {[0, 3, 6, 9].map((f) => (
          <AvatarPortrait key={f} avatar={avatar} frame={f} size={f ? 48 : 96} label={f ? undefined : 'Aperçu du personnage'} />
        ))}
      </div>
      <p className="muted small">Votre personnage est gardé pour vos prochaines visites.</p>
      <div className="wardrobe-layout">
        <div className="wardrobe-tabs" role="tablist" aria-orientation="vertical" aria-label="Catégories" onKeyDown={onTabKey}>
          {WARDROBE_TABS.map((t) => (
            <button
              key={t.id}
              id={`wtab-${t.id}`}
              role="tab"
              aria-selected={tab === t.id}
              aria-controls="wardrobe-panel"
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
            >
              {t.name}
            </button>
          ))}
          <button className="btn btn-small wardrobe-reset" onClick={() => actions.setAvatar(DEFAULT_AVATAR)}>
            Personnage d’origine
          </button>
        </div>
        <div id="wardrobe-panel" className="wardrobe-panel" role="tabpanel" aria-labelledby={`wtab-${tab}`}>
          <WardrobeSection tab={tab} />
        </div>
      </div>
    </div>
  )
}

// faits repris de data/projects.ts : garder les deux en cohérence
const INTERESTS = [
  { icon: Code, title: 'Développement', desc: 'Sites et applications web (BridgeEvent, The Art of Data, ce portfolio) et outils d’automatisation en Python.' },
  { icon: Tent, title: 'Scoutisme', desc: 'Direction d’un camp de deux semaines, organisation d’un rassemblement de 300 scouts.' },
  { icon: HandHeart, title: 'Solidarité', desc: 'Camps solidaires : projet au Cameroun avec l’association NOKAYO, reconstruction dans la vallée de la Roya, ferme-refuge.' },
  { icon: Mountain, title: 'Sport', desc: 'Course à pied, randonnée, escalade, vélo. Plus de 42 km parcourus à la No Finish Line.' },
  { icon: Gamepad2, title: 'Jeux vidéo', desc: 'Y jouer, et en créer : deux jeux avec Unity, des bots Python, et cette ville à explorer.' },
  { icon: Lightbulb, title: 'Entrepreneuriat', desc: 'Étudiant-entrepreneur avec Pépite Méditerranée, porteur du projet BridgeEvent.' },
]

export function Interests() {
  return (
    <ul className="achievements">
      {INTERESTS.map(({ icon: Icon, title, desc }) => (
        <li key={title}>
          <span className="ach-icon" aria-hidden="true">
            <Icon size={14} />
          </span>
          <span>
            <span className="mission-title">{title}</span>
            <span className="muted small">{desc}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export function Secret() {
  return (
    <div>
      <div className="charsheet">
        <Portrait row={1} size={96} label={profile.firstName} />
        <div className="charsheet-main">
          <p className="charsheet-name">{profile.firstName}</p>
          <dl className="charsheet-stats">
            {profile.altBio.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
