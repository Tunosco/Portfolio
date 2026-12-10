import { Cpu, FileText, FolderKanban, Keyboard, Mail, Moon, ScrollText, Shirt, Sun, Volume2, VolumeX } from 'lucide-react'
import { ZONES } from '../game/cityLayout'
import { achievements } from '../data/progression'
import { profile } from '../data/profile'
import { actions, useStore, type PanelId } from '../state/store'
import { AvatarPortrait } from './Portrait'

/** Un clic souris ne doit pas laisser le focus sur le bouton (sinon Espace le réactive en jeu). */
const blurAfterClick = (e: React.MouseEvent<HTMLElement>) => {
  if (e.detail > 0) e.currentTarget.blur()
}

function HudButton({ panel, label, shortcut, children }: { panel: PanelId; label: string; shortcut?: string; children: React.ReactNode }) {
  const open = useStore((s) => s.panel?.id === panel)
  return (
    <button
      className={`hud-btn${open ? ' is-active' : ''}`}
      onClick={(e) => {
        blurAfterClick(e)
        actions.openPanel(panel)
      }}
      aria-label={shortcut ? `${label} (${shortcut})` : label}
      title={shortcut ? `${label} (${shortcut})` : label}
    >
      {children}
      <span className="hud-btn-label">{label}</span>
    </button>
  )
}

export function Hud() {
  const unlocked = useStore((s) => s.progress.achievements)
  const zoneId = useStore((s) => s.zone)
  const sound = useStore((s) => s.sound)
  const night = useStore((s) => s.night)
  const avatar = useStore((s) => s.avatar)
  const done = achievements.filter((a) => unlocked.includes(a.id)).length
  const zone = ZONES.find((z) => z.id === zoneId)

  return (
    <header className="hud">
      <div className="hud-id">
        <AvatarPortrait avatar={avatar} size={32} />
        <div>
          <p className="hud-name">Visiteur</p>
          <button
            className="hud-progress"
            onClick={(e) => {
              blurAfterClick(e)
              actions.openPanel('journal')
            }}
            aria-label={`Succès : ${done} sur ${achievements.length}`}
          >
            <span className="progress progress-small" aria-hidden="true">
              <span style={{ width: `${(done / achievements.length) * 100}%` }} />
            </span>
            <span className="small">
              {done}/{achievements.length}
            </span>
          </button>
        </div>
      </div>

      <p className="hud-zone" aria-live="polite">
        <span className="hud-zone-dot" style={{ background: zone ? `#${zone.color.toString(16).padStart(6, '0')}` : '#5b6680' }} />
        {zone ? zone.name : 'Rues de Data City'}
        <span className="hud-owner">Portfolio de {profile.firstName}</span>
      </p>

      <nav className="hud-nav" aria-label="Sections du portfolio">
        <HudButton panel="projects" label="Projets">
          <FolderKanban size={17} />
        </HudButton>
        <HudButton panel="skills" label="Compétences">
          <Cpu size={17} />
        </HudButton>
        <HudButton panel="resume" label="CV">
          <FileText size={17} />
        </HudButton>
        <HudButton panel="contact" label="Contact">
          <Mail size={17} />
        </HudButton>
        <span className="hud-sep" aria-hidden="true" />
        <HudButton panel="journal" label="Journal" shortcut="J">
          <ScrollText size={17} />
        </HudButton>
        <HudButton panel="wardrobe" label="Personnage">
          <Shirt size={17} />
        </HudButton>
        <button
          className="hud-btn"
          onClick={(e) => {
            blurAfterClick(e)
            actions.setSound(!sound)
          }}
          aria-pressed={sound}
          aria-label={sound ? 'Couper le son' : 'Activer le son'}
          title={sound ? 'Couper le son' : 'Activer le son'}
        >
          {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
          <span className="hud-btn-label">Son</span>
        </button>
        <button
          className="hud-btn"
          onClick={(e) => {
            blurAfterClick(e)
            actions.setNight(!night)
          }}
          aria-pressed={night}
          aria-label={night ? 'Passer en mode jour' : 'Passer en mode nuit'}
          title={night ? 'Passer en mode jour' : 'Passer en mode nuit'}
        >
          {night ? <Moon size={17} /> : <Sun size={17} />}
          <span className="hud-btn-label">{night ? 'Nuit' : 'Jour'}</span>
        </button>
        <button
          className="btn btn-controls"
          onClick={(e) => {
            blurAfterClick(e)
            actions.openPanel('controls')
          }}
        >
          <Keyboard size={16} /> Commandes
        </button>
      </nav>
    </header>
  )
}
