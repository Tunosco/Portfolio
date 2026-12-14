/**
 * État partagé entre Phaser (la ville) et React (l'interface).
 * Petit store maison : un objet, des abonnés, useSyncExternalStore côté React.
 */
import { useSyncExternalStore } from 'react'
import { achievements, CORE_SECTIONS, type Progress } from '../data/progression'
import { sfx } from '../audio/sound'
import { DEFAULT_AVATAR, sanitizeAvatar, type Avatar } from '../game/avatar'
export type PanelId =
  | 'about'
  | 'skills'
  | 'projects'
  | 'journey'
  | 'resume'
  | 'contact'
  | 'journal'
  | 'interests'
  | 'controls'
  | 'map'
  | 'certifications'
  | 'secret'
  | 'wardrobe'

export type PanelState = { id: PanelId; arg?: string }

/* ---------- touches configurables ---------- */
export type KeyAction = 'up' | 'down' | 'left' | 'right' | 'run' | 'interact'
/** `code` = keyCode du navigateur (ce que Phaser utilise), `label` = ce qu'on affiche. */
export type KeyBinding = { code: number; label: string }
export type Bindings = Record<KeyAction, KeyBinding[]>
const k = (code: number, label: string): KeyBinding => ({ code, label })
export const KEY_PRESETS: { id: string; label: string; bindings: Bindings }[] = [
  {
    id: 'azerty',
    label: 'ZQSD (défaut)',
    bindings: { up: [k(90, 'Z')], down: [k(83, 'S')], left: [k(81, 'Q')], right: [k(68, 'D')], run: [k(16, 'Maj')], interact: [k(69, 'E')] },
  },
]
/** Toujours actives en plus des touches choisies. */
export const FIXED_KEYS: Partial<Record<KeyAction, KeyBinding[]>> = {
  up: [k(38, '↑')],
  down: [k(40, '↓')],
  left: [k(37, '←')],
  right: [k(39, '→')],
  interact: [k(32, 'Espace')],
}
export const codesFor = (b: Bindings, a: KeyAction) => [...b[a], ...(FIXED_KEYS[a] ?? [])].map((x) => x.code)
const KEYS_KEY = 'datacity.keys.v2' // v2 : WASD retiré, les anciens réglages sont ignorés
function loadBindings(): Bindings {
  try {
    const raw = localStorage.getItem(KEYS_KEY)
    if (raw) return { ...KEY_PRESETS[0].bindings, ...JSON.parse(raw) }
  } catch {
    /* ignoré */
  }
  return KEY_PRESETS[0].bindings
}
function saveBindings(b: Bindings) {
  try {
    localStorage.setItem(KEYS_KEY, JSON.stringify(b))
  } catch {
    /* ignoré */
  }
}
export type Toast = { id: number; title: string; text: string }

export type State = {
  screen: 'menu' | 'intro' | 'game'
  panel: PanelState | null
  dialogue: string | null // id du PNJ
  sound: boolean
  night: boolean
  zone: string | null
  area: 'city' | 'central' | 'jeux' | 'asso'
  bindings: Bindings
  toasts: Toast[]
  congrats: boolean
  progress: Progress
  avatar: Avatar // apparence du joueur
  canInteract: boolean // une cible est à portée : affiche le bouton A sur écran tactile
}

const STORAGE_KEY = 'datacity.progress.v1'
const SOUND_KEY = 'datacity.sound'
const NIGHT_KEY = 'datacity.night'
const AVATAR_KEY = 'datacity.avatar.v1'
const loadAvatar = () => {
  try {
    return sanitizeAvatar(JSON.parse(localStorage.getItem(AVATAR_KEY) ?? '{}'))
  } catch {
    return DEFAULT_AVATAR
  }
}
const loadNight = () => {
  try {
    return localStorage.getItem(NIGHT_KEY) !== '0'
  } catch {
    return true
  }
}
const emptyProgress = (): Progress => ({ zones: [], sections: [], projects: [], secrets: [], achievements: [], introSeen: false })

function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyProgress()
    const p: Progress = { ...emptyProgress(), ...JSON.parse(raw) }
    // succès ajoutés depuis la dernière visite : débloqués sans attendre une nouvelle action
    const fresh = achievements.filter((a) => !p.achievements.includes(a.id) && a.test(p)).map((a) => a.id)
    return fresh.length ? { ...p, achievements: [...p.achievements, ...fresh] } : p
  } catch {
    return emptyProgress()
  }
}

let state: State = {
  screen: 'menu',
  panel: null,
  dialogue: null,
  sound: false, // coupé par défaut, activé seulement par une action du visiteur
  night: loadNight(), // nuit par défaut : c'est l'ambiance d'origine de la ville
  zone: null,
  area: 'city',
  bindings: loadBindings(),
  toasts: [],
  congrats: false,
  progress: loadProgress(),
  avatar: loadAvatar(),
  canInteract: false,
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
type GameEvent = { type: 'teleport'; place: string } | { type: 'reset' }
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
export const virtualPad = { x: 0, y: 0, walk: false, action: false }
/** Position du joueur en tuiles, lue par la mini-carte. */
export const playerPos = { x: 0, y: 0 } // en tuiles, coordonnées du monde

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
  const wasComplete = CORE_SECTIONS.every((s) => state.progress.sections.includes(s))
  const isComplete = CORE_SECTIONS.every((s) => progress.sections.includes(s))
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
  commit({ ...p, [key]: [...p[key], value] })
}

const SECTION_PANELS: PanelId[] = ['about', 'skills', 'projects', 'journey', 'resume', 'contact', 'certifications']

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
  setArea(area: State['area']) {
    set({ area })
  },
  /** Appelé à chaque image par la scène : ne prévient les abonnés qu'en cas de changement. */
  setCanInteract(on: boolean) {
    if (on !== state.canInteract) set({ canInteract: on })
  },
  /** Attribue une touche à une action ; elle est retirée des autres actions pour éviter les conflits. */
  bindKey(action: KeyAction, binding: KeyBinding) {
    const next = Object.fromEntries(
      Object.entries(state.bindings).map(([a, list]) => [a, a === action ? [binding] : list.filter((x) => x.code !== binding.code)]),
    ) as Bindings
    set({ bindings: next })
    saveBindings(next)
  },
  applyPreset(id: string) {
    const p = KEY_PRESETS.find((x) => x.id === id)
    if (!p) return
    set({ bindings: p.bindings })
    saveBindings(p.bindings)
  },
  unlockSecret(id: string) {
    addTo('secrets', id)
  },
  startNewGame() {
    commit({ zones: [], sections: [], projects: [], secrets: [], achievements: [], introSeen: true }, true)
    set({ screen: 'intro', panel: null, dialogue: null, congrats: false, zone: null })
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
  setSound(on: boolean) {
    set({ sound: on })
    try {
      localStorage.setItem(SOUND_KEY, on ? '1' : '0')
    } catch {
      /* ignoré */
    }
  },
  setNight(on: boolean) {
    set({ night: on })
    try {
      localStorage.setItem(NIGHT_KEY, on ? '1' : '0')
    } catch {
      /* ignoré */
    }
  },
  setAvatar(patch: Partial<Avatar>) {
    const avatar = { ...state.avatar, ...patch }
    set({ avatar })
    actions.unlockSecret('outfit') // succès « Relooking »
    try {
      localStorage.setItem(AVATAR_KEY, JSON.stringify(avatar))
    } catch {
      /* ignoré */
    }
  },
  closeCongrats() {
    set({ congrats: false })
  },
  teleport(place: string) {
    set({ panel: null, screen: 'game' })
    gameBus.emit({ type: 'teleport', place })
  },
}

/** Le jeu ignore les déplacements tant qu'une interface est ouverte. */
export const isUiBlocking = () =>
  state.screen !== 'game' || !!state.panel || !!state.dialogue || state.congrats

/** Téléphone ou tablette : commandes tactiles et rendu allégé. */
export const isTouch = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
