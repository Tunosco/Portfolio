import { useEffect, useState } from 'react'
import { PhaserGame } from '../game/PhaserGame'
import { DISTRICTS } from '../game/cityLayout'
import { setAudioEnabled } from '../audio/sound'
import { actions, getState, useStore, type PanelState } from '../state/store'
import { Window } from './Window'
import { Hud } from './Hud'
import { Minimap } from './Minimap'
import { Dialogue } from './Dialogue'
import { Congrats, Intro, MainMenu, Toasts } from './Screens'
import { RecruiterMode } from './RecruiterMode'
import { TouchControls } from './TouchControls'
import { About, Certifications, Journey, Resume, Skills } from './panels/Sections'
import { Projects } from './panels/Projects'
import { Contact } from './panels/Contact'
import { Journal } from './panels/Journal'
import { Terminal } from './panels/Terminal'
import { Controls, MapPanel, Note, Secret } from './panels/Misc'

const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`
const color = (id: string) => hex(DISTRICTS.find((d) => d.id === id)!.color)

const PANELS: Record<PanelState['id'], { title: string; path: string; accent?: string; wide?: boolean }> = {
  about: { title: 'Qui suis-je ?', path: 'central-district / profil', accent: color('central') },
  skills: { title: 'Compétences', path: 'data-lab / compétences', accent: color('datalab') },
  certifications: { title: 'Certifications', path: 'data-lab / certifications', accent: color('datalab') },
  projects: { title: 'Projets', path: 'project-district / archive', accent: color('projects'), wide: true },
  journey: { title: 'Parcours', path: 'knowledge-district / registre', accent: color('knowledge') },
  resume: { title: 'Curriculum vitae', path: 'headquarters / bureau', accent: color('hq'), wide: true },
  contact: { title: 'Me contacter', path: 'communication-center / canal ouvert', accent: color('comms') },
  journal: { title: 'Journal de missions', path: 'système / journal' },
  terminal: { title: 'Terminal', path: 'système / terminal public', wide: true },
  controls: { title: 'Commandes', path: 'central-district / terminal' },
  map: { title: 'Carte de Data City', path: 'central-district / carte', wide: true },
  secret: { title: 'Salle des serveurs', path: 'root / ???', accent: '#ff4fa3' },
  note: { title: 'Distributeur', path: 'neon-park / distributeur' },
}

function PanelContent({ p }: { p: PanelState }) {
  switch (p.id) {
    case 'about':
      return <About />
    case 'skills':
      return <Skills arg={p.arg} />
    case 'certifications':
      return <Certifications />
    case 'projects':
      return <Projects arg={p.arg} />
    case 'journey':
      return <Journey arg={p.arg} />
    case 'resume':
      return <Resume />
    case 'contact':
      return <Contact arg={p.arg} />
    case 'journal':
      return <Journal />
    case 'terminal':
      return <Terminal />
    case 'controls':
      return <Controls />
    case 'map':
      return <MapPanel />
    case 'secret':
      return <Secret />
    case 'note':
      return <Note arg={p.arg} />
  }
}

/** Garde le dernier panneau affiché le temps de l'animation de fermeture. */
function usePresence(value: PanelState | null, ms = 160): [PanelState | null, boolean] {
  const [shown, setShown] = useState(value)
  useEffect(() => {
    if (value) {
      setShown(value)
      return
    }
    const t = setTimeout(() => setShown(null), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return [value ?? shown, !value && !!shown]
}

export function App() {
  const screen = useStore((s) => s.screen)
  const panel = useStore((s) => s.panel)
  const dialogue = useStore((s) => s.dialogue)
  const recruiter = useStore((s) => s.recruiter)
  const congrats = useStore((s) => s.congrats)
  const sound = useStore((s) => s.sound)
  const [shown, closing] = usePresence(panel)
  const [touch] = useState(() => matchMedia('(pointer: coarse)').matches)

  useEffect(() => {
    setAudioEnabled(sound)
  }, [sound])

  // raccourcis globaux
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = getState()
      const typing = (e.target as HTMLElement).closest('input, textarea, select')
      if (e.key === 'Escape') {
        if (s.panel) actions.closePanel()
        else if (s.dialogue) actions.endDialogue()
        else if (s.recruiter) actions.setRecruiter(false)
        else if (s.congrats) actions.closeCongrats()
        else if (s.screen === 'game') actions.openMenu()
        else if (s.screen === 'menu' && s.progress.introSeen) actions.continueGame()
        return
      }
      if (typing || e.ctrlKey || e.metaKey || e.altKey || s.screen !== 'game' || s.recruiter || s.dialogue) return
      const map: Record<string, () => void> = {
        j: () => actions.openPanel('journal'),
        m: () => actions.openPanel('map'),
        t: () => actions.openPanel('terminal'),
        r: () => actions.setRecruiter(true),
      }
      const fn = map[e.key.toLowerCase()]
      if (fn && !(s.panel && e.key.toLowerCase() === 't')) {
        e.preventDefault()
        fn()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const meta = shown ? PANELS[shown.id] : null

  return (
    <>
      <a className="skip-link" href="#" onClick={(e) => (e.preventDefault(), actions.setRecruiter(true))}>
        Passer le jeu : version classique du portfolio
      </a>
      <PhaserGame />
      <p className="sr-only">
        Data City est un portfolio jouable : une ville en pixel art à explorer. Toutes les informations sont aussi disponibles sans jouer, via le Recruiter Mode.
      </p>

      {screen === 'game' && !recruiter && (
        <>
          <Hud />
          <Minimap />
          {touch && !panel && !dialogue && <TouchControls />}
        </>
      )}

      {dialogue && <Dialogue key={dialogue} npcId={dialogue} />}

      {shown && meta && (
        <Window
          key={`${shown.id}-${shown.arg ?? ''}`}
          title={meta.title}
          path={meta.path}
          accent={meta.accent}
          wide={meta.wide}
          closing={closing}
          onClose={() => actions.closePanel()}
        >
          <PanelContent p={shown} />
        </Window>
      )}

      {screen === 'menu' && !recruiter && <MainMenu />}
      {screen === 'intro' && !recruiter && <Intro />}
      {congrats && !recruiter && <Congrats />}
      {recruiter && <RecruiterMode />}
      <Toasts />
    </>
  )
}
