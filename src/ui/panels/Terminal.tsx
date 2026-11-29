import { useEffect, useRef, useState } from 'react'
import { cv, fullName, journey, links, profile, skills } from '../../data/profile'
import { projects } from '../../data/projects'
import { DISTRICTS } from '../../game/cityLayout'
import { actions, type PanelId } from '../../state/store'
import { sfx } from '../../audio/sound'

type Line = { kind: 'in' | 'out' | 'err' | 'accent'; text: string }

const OPENABLE: Record<string, PanelId> = {
  about: 'about',
  skills: 'skills',
  projects: 'projects',
  journey: 'journey',
  cv: 'resume',
  resume: 'resume',
  contact: 'contact',
  map: 'map',
  journal: 'journal',
}

const FILES: Record<string, string[]> = {
  'about.txt': profile.bio,
  'stage.txt': [profile.availability],
  '.secret': ['Indice : certaines commandes ne répondent qu’à l’administrateur.', 'Essaie de demander poliment qui tu es.'],
}

/** Interprète une commande. Renvoie les lignes à afficher, ou null pour « clear ». */
export function runCommand(raw: string): Line[] | null {
  const [cmd = '', ...args] = raw.trim().split(/\s+/)
  const a = args.join(' ').toLowerCase()
  const out = (...t: string[]): Line[] => t.map((text) => ({ kind: 'out', text }))
  switch (cmd.toLowerCase()) {
    case '':
      return []
    case 'clear':
      return null
    case 'help':
      return out(
        'Commandes disponibles :',
        '  about       présentation',
        '  projects    liste des projets',
        '  skills      compétences',
        '  contact     coordonnées',
        '  resume      accès au CV',
        '  open <x>    ouvrir une section (about, skills, projects, journey, cv, contact, map)',
        '  goto <x>    se rendre dans un quartier (central, datalab, projects, knowledge, hq, comms)',
        '  ls          lister les fichiers',
        '  cat <f>     lire un fichier',
        '  clear       effacer le terminal',
      )
    case 'about':
      return out(`${fullName()}, ${profile.role}.`, ...profile.bio, profile.availability)
    case 'projects':
      return out(...projects.map((p) => `- ${p.title} [${p.categories.join(', ')}]`), 'Détails : open projects')
    case 'skills':
      return out(...skills.map((s) => `${s.title} : ${s.items.map((i) => i.name).join(', ')}`))
    case 'journey':
      return out(...journey.map((j) => `- ${j.period} : ${j.title}`))
    case 'contact':
      return out(
        `E-mail   : ${links.email ?? 'bientôt disponible'}`,
        `LinkedIn : ${links.linkedin ?? 'bientôt disponible'}`,
        `GitHub   : ${links.github ?? 'bientôt disponible'}`,
      )
    case 'resume':
    case 'cv':
      return out(`CV : ${cv.file}`, 'Ouvrir l’aperçu : open cv')
    case 'open': {
      const panel = OPENABLE[a]
      if (!panel) return [{ kind: 'err', text: `Section inconnue : ${a || '(vide)'}` }]
      setTimeout(() => actions.openPanel(panel), 250)
      return out(`Ouverture de ${a}…`)
    }
    case 'goto': {
      const d = DISTRICTS.find((x) => x.id === a || x.name.toLowerCase() === a)
      if (!d) return [{ kind: 'err', text: `Quartier inconnu. Valeurs : ${DISTRICTS.map((x) => x.id).join(', ')}` }]
      setTimeout(() => actions.teleport(d.id), 250)
      return out(`Transfert vers ${d.name}…`)
    }
    case 'ls':
      return out(args.includes('-a') ? Object.keys(FILES).join('  ') : Object.keys(FILES).filter((f) => !f.startsWith('.')).join('  '))
    case 'cat':
      return FILES[args[0]] ? out(...FILES[args[0]]) : [{ kind: 'err', text: `cat: ${args[0] ?? ''}: fichier introuvable` }]
    case 'whoami':
      return out('visiteur')
    case 'sudo':
      if (a === 'whoami') {
        actions.unlockSecret('terminal')
        return [{ kind: 'accent', text: 'root. Accès accordé. Fiche personnage :' }, ...out(...profile.altBio)]
      }
      return [{ kind: 'err', text: a ? `sudo : « ${a} » n’est pas autorisé. Indice : qui es-tu ?` : 'usage : sudo <commande>' }]
    case 'exit':
      setTimeout(() => actions.closePanel(), 150)
      return out('Déconnexion.')
    default:
      return [{ kind: 'err', text: `Commande inconnue : ${cmd}. Tape « help ».` }]
  }
}

export function Terminal() {
  const [log, setLog] = useState<Line[]>([
    { kind: 'accent', text: 'DATA CITY OS, terminal public' },
    { kind: 'out', text: 'Tape « help » pour la liste des commandes.' },
  ])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [hIndex, setHIndex] = useState(-1)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [log])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const res = runCommand(input)
    sfx(res && res.some((l) => l.kind === 'err') ? 'error' : 'blip')
    setLog((l) => (res === null ? [] : [...l, { kind: 'in', text: input }, ...res]))
    if (input.trim()) setHistory((h) => [input, ...h].slice(0, 30))
    setHIndex(-1)
    setInput('')
  }

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault()
      const i = Math.min(hIndex + 1, history.length - 1)
      setHIndex(i)
      setInput(history[i])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const i = hIndex - 1
      setHIndex(i)
      setInput(i >= 0 ? history[i] : '')
    }
  }

  return (
    <div className="terminal">
      <div className="terminal-log" aria-live="polite">
        {log.map((l, i) => (
          <div key={i} className={`t-${l.kind}`}>
            {l.kind === 'in' ? `visiteur@data-city:~$ ${l.text}` : l.text}
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={submit} className="terminal-input">
        <label htmlFor="term-in">visiteur@data-city:~$</label>
        <input
          id="term-in"
          data-autofocus
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            sfx('type')
          }}
          onKeyDown={onKey}
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="off"
        />
      </form>
    </div>
  )
}
