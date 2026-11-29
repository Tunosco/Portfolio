/**
 * État partagé entre Phaser (la ville) et React (l'interface).
 * Petit store maison : un objet, des abonnés, useSyncExternalStore côté React.
 */
import { useSyncExternalStore } from 'react'
import { achievements, missions, type Progress } from '../data/progression'
import { sfx } from '../audio/sound'

export type PanelId =
  | 'about'
  | 'skills'
  | 'projects'
  | 'journey'
  | 'resume'
  | 'contact'
  | 'journal'
  | 'terminal'
  | 'controls'
  | 'map'
  | 'certifications'
  | 'secret'
  | 'note'

export type PanelState = { id: PanelId; arg?: string }
export type Toast = { id: number; title: string; text: string }

export type State = {
  screen: 'menu' | 'intro' | 'game'
  panel: PanelState | null
  dialogue: string | null // id du PNJ
  recruiter: boolean
  sound: boolean
  zone: string | null
  toasts: Toast[]
  congrats: boolean
  progress: Progress
}

const STORAGE_KEY = 'datacity.progress.v1'
const SOUND_KEY = 'datacity.sound'
const emptyProgress = (): Progress => ({ zones: [], sections: [], projects: [], secrets: [], achievements: [], introSeen: false })

function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...emptyProgress(), ...JSON.parse(raw) } : emptyProgress()
  } catch {
    return emptyProgress()
  }
}

let state: State = {
  screen: 'menu',
  panel: null,
  dialogue: null,
  recruiter: false,
  sound: false, // coupé par défaut, activé seulement par une action du visiteur
  zone: null,
  toasts: [],
  congrats: false,
  progress: loadProgress(),
}

const listeners = new Set<() => void>()
export const getState = () => state

function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
export { subscribe }

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state))
}

/* ---------- événements vers le jeu ---------- */
type GameEvent = { type: 'teleport'; district: string } | { type: 'reset' }
const gameListeners = new Set<(e: GameEvent) => void>()
export const gameBus = {
  on(fn: (e: GameEvent) => void) {
    gameListeners.add(fn)
    return () => {
      gameListeners.delete(fn)
    }
  },
  emit(e: GameEvent) {
    gameListeners.forEach((fn) => fn(e))
  },
}

/** Entrées des commandes tactiles, lues à chaque frame par la scène. */
export const virtualPad = { x: 0, y: 0, run: false, action: false }
/** Position du joueur en tuiles, lue par la mini-carte. */
export const playerPos = { x: 0, y: 0 }

/* ---------- progression ---------- */
let toastId = 0
function toast(title: string, text: string) {
  const t = { id: ++toastId, title, text }
  set({ toasts: [...state.toasts, t] })
  setTimeout(() => set({ toasts: state.toasts.filter((x) => x.id !== t.id) }), 4200)
}

function commit(progress: Progress, silent = false) {
  const fresh = achievements.filter((a) => !progress.achievements.includes(a.id) && a.test(progress))
  if (fresh.length) progress = { ...progress, achievements: [...progress.achievements, ...fresh.map((a) => a.id)] }
  const wasComplete = missions.every((m) => state.progress.sections.includes(m.section))
  const isComplete = missions.every((m) => progress.sections.includes(m.section))
  set({ progress, congrats: state.congrats || (!silent && !wasComplete && isComplete) })
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    /* stockage indisponible (navigation privée) : la progression reste en mémoire */
  }
  if (silent) return
  fresh.forEach((a) => {
    toast('Succès débloqué', a.title)
    sfx('success')
  })
}

function addTo(key: 'zones' | 'sections' | 'projects' | 'secrets', value: string) {
  const p = state.progress
  if (p[key].includes(value)) return
  const mission = key === 'sections' ? missions.find((m) => m.section === value) : undefined
  commit({ ...p, [key]: [...p[key], value] })
  if (mission) {
    toast('Mission accomplie', mission.title)
    sfx('mission')
  }
}

const SECTION_PANELS: PanelId[] = ['about', 'skills', 'projects', 'journey', 'resume', 'contact']

export const actions = {
  openPanel(id: PanelId, arg?: string) {
    set({ panel: { id, arg }, dialogue: null })
    sfx('open')
    if (SECTION_PANELS.includes(id)) addTo('sections', id)
    if (id === 'projects' && arg) addTo('projects', arg)
  },
  viewProject(projectId: string) {
    addTo('sections', 'projects')
    addTo('projects', projectId)
  },
  closePanel() {
    if (!state.panel) return
    set({ panel: null })
    sfx('close')
  },
  talk(npcId: string) {
    set({ dialogue: npcId, panel: null })
    sfx('blip')
  },
  endDialogue() {
    set({ dialogue: null })
  },
  visitZone(id: string | null) {
    if (id === state.zone) return
    set({ zone: id })
    if (id) addTo('zones', id)
  },
  unlockSecret(id: string) {
    addTo('secrets', id)
  },
  startNewGame() {
    commit({ zones: [], sections: [], projects: [], secrets: [], achievements: [], introSeen: true }, true)
    set({ screen: 'intro', panel: null, dialogue: null, recruiter: false, congrats: false, zone: null })
    gameBus.emit({ type: 'reset' })
  },
  continueGame() {
    if (!state.progress.introSeen) {
      commit({ ...state.progress, introSeen: true }, true)
      set({ screen: 'intro' })
    } else set({ screen: 'game' })
  },
  startExploring() {
    set({ screen: 'game' })
  },
  openMenu() {
    set({ screen: 'menu', panel: null, dialogue: null })
  },
  /** Depuis le menu : ouvrir une section sans passer par l'intro. */
  menuShortcut(id: PanelId) {
    if (!state.progress.introSeen) commit({ ...state.progress, introSeen: true }, true)
    set({ screen: 'game' })
    actions.openPanel(id)
  },
  setRecruiter(on: boolean) {
    set({ recruiter: on, panel: null, dialogue: null })
  },
  setSound(on: boolean) {
    set({ sound: on })
    try {
      localStorage.setItem(SOUND_KEY, on ? '1' : '0')
    } catch {
      /* ignoré */
    }
  },
  closeCongrats() {
    set({ congrats: false })
  },
  teleport(district: string) {
    set({ panel: null, screen: 'game', recruiter: false })
    gameBus.emit({ type: 'teleport', district })
  },
}

/** Le jeu ignore les déplacements tant qu'une interface est ouverte. */
export const isUiBlocking = () =>
  state.screen !== 'game' || !!state.panel || !!state.dialogue || state.recruiter || state.congrats

export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
