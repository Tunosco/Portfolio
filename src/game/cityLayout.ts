/**
 * Plan de Data City : données pures, sans Phaser.
 * Utilisé par la scène (rendu, collisions, interactions) et par la mini-carte React.
 *
 * Unités : tuiles de 16 px. Feuille : public/assets/tiles/city.png (Kenney, 37 colonnes).
 */
import { projects } from '../data/projects'
import type { PanelId } from '../state/store'

export const TILE = 16
export const MAP_W = 96
export const MAP_H = 72
const SHEET_COLS = 37
export const t = (c: number, r: number) => r * SHEET_COLS + c

/* ---------------- tuiles ---------------- */
export const G = {
  side: t(1, 20),
  plaza: t(7, 20),
  sand: t(4, 20),
  asphalt: t(11, 19),
  dashH: t(9, 19),
  dashV: t(9, 20),
  zebraH: t(10, 22), // passage piéton sur une route horizontale
  zebraV: t(13, 22), // passage piéton sur une route verticale
  grass: t(0, 24),
  grass2: t(1, 24),
  concrete: t(2, 24),
  cobble: t(8, 24),
  parkP: t(13, 24),
}

export type Wall = 'brick' | 'stone' | 'sand' | 'glass'
export type Roof = 'red' | 'gray' | 'light' | 'beige'
/** Colonnes gauche / milieu / droite des façades (lignes 9 et 10 de la feuille). */
export const WALLS: Record<Wall, [number, number, number]> = {
  brick: [1, 2, 3],
  stone: [5, 6, 7],
  sand: [9, 10, 11],
  glass: [13, 14, 15],
}
/** Coin haut-gauche (col, ligne) du bloc de toit 2x2 encadré, étiré par la scène. */
export const ROOFS: Record<Roof, [number, number]> = {
  red: [4, 2],
  gray: [12, 2],
  light: [20, 2],
  beige: [28, 2],
}
const DOORS: Record<Wall, [number, number]> = {
  brick: [20, 26],
  stone: [23, 26],
  sand: [26, 26],
  glass: [23, 26],
}
const WINDOWS: Record<Wall, number> = { brick: t(25, 16), sand: t(25, 16), stone: t(25, 19), glass: t(25, 19) }

/* ---------------- accessoires ---------------- */
/** Rectangle source en pixels dans city.png. `base` = hauteur (px) de l'emprise au sol bloquante. */
export type PropDef = {
  x: number
  y: number
  w: number
  h: number
  base: number
  light?: { color: number; radius: number; intensity: number; dy: number }
}
const tileProp = (c: number, r: number, rows = 1, base = 10, light?: PropDef['light']): PropDef => ({
  x: c * TILE,
  y: r * TILE,
  w: TILE,
  h: rows * TILE,
  base,
  light,
})

export const PROPS = {
  lamp: tileProp(1, 16, 3, 6, { color: 0xffa65c, radius: 64, intensity: 0.9, dy: -34 }),
  streetlight: tileProp(8, 16, 3, 6, { color: 0x9fd8ff, radius: 76, intensity: 0.75, dy: -40 }),
  bench: tileProp(15, 15, 1, 8),
  kiosk: tileProp(24, 8),
  atm: tileProp(25, 8),
  terminal: tileProp(26, 8),
  server: tileProp(27, 8),
  vendOrange: tileProp(28, 7, 2, 10),
  vendGreen: tileProp(29, 7, 2, 10),
  bin: tileProp(33, 3, 1, 8),
  barrel: tileProp(32, 3, 1, 8),
  hydrant: tileProp(15, 14, 1, 6),
  cone: tileProp(14, 18, 1, 6),
  crate: tileProp(13, 16),
  boxes: tileProp(14, 16),
  drawers: tileProp(12, 17),
  mailbox: tileProp(12, 15),
  tree: tileProp(33, 10, 2, 6),
  treeB: tileProp(31, 10, 2, 6),
  treeC: tileProp(35, 10, 2, 6),
  pot: tileProp(33, 12, 1, 8),
  statue: tileProp(35, 2, 2, 12),
  tires: tileProp(14, 14, 1, 8),
  stall: tileProp(34, 14, 2, 12),
  stallB: tileProp(35, 14, 2, 12),
  carGreen: { x: 31 * TILE, y: 16 * TILE, w: 48, h: 32, base: 18 },
  carGray: { x: 31 * TILE, y: 20 * TILE, w: 48, h: 32, base: 18 },
  carOrange: { x: 31 * TILE, y: 24 * TILE, w: 48, h: 32, base: 18 },
  fountain: { x: 26 * TILE, y: 4 * TILE, w: 58, h: 48, base: 44 },
} satisfies Record<string, PropDef>
export type PropKind = keyof typeof PROPS

/** Enseignes lumineuses : non soumises à l'éclairage, donc elles « brillent ». */
export const SIGNS = {
  green: { x: 31 * TILE, y: 4 * TILE, w: 48, h: 16, color: 0x5be37d },
  teal: { x: 34 * TILE, y: 4 * TILE, w: 48, h: 16, color: 0x4fd1e8 },
  orange: { x: 31 * TILE, y: 7 * TILE, w: 48, h: 16, color: 0xffa24c },
  textTeal: { x: 35 * TILE, y: 7 * TILE, w: 32, h: 16, color: 0x4fd1e8 },
  textOrange: { x: 35 * TILE, y: 8 * TILE, w: 32, h: 16, color: 0xffa24c },
  vertical: { x: 34 * TILE, y: 7 * TILE, w: 16, h: 32, color: 0x5be37d },
}
export type SignKind = keyof typeof SIGNS

/* ---------------- quartiers ---------------- */
export type Rect = { x: number; y: number; w: number; h: number }
export type District = {
  id: string
  name: string
  sub: string
  color: number
  rect: Rect
  spawn: { x: number; y: number }
  main: boolean
}

const A = { x: 0, w: 30 }
const B = { x: 33, w: 29 }
const C = { x: 65, w: 31 }
const R1 = { y: 0, h: 22 }
const R2 = { y: 25, h: 21 }
const R3 = { y: 49, h: 23 }
const block = (col: { x: number; w: number }, row: { y: number; h: number }): Rect => ({ x: col.x, y: row.y, w: col.w, h: row.h })

export const DISTRICTS: District[] = [
  { id: 'central', name: 'Central District', sub: 'Qui suis-je ?', color: 0xffa24c, rect: block(B, R2), spawn: { x: 47, y: 39 }, main: true },
  { id: 'datalab', name: 'Data Lab', sub: 'Compétences', color: 0x4fd1e8, rect: block(A, R1), spawn: { x: 13, y: 15 }, main: true },
  { id: 'projects', name: 'Project District', sub: 'Réalisations', color: 0x9d7bff, rect: block(C, R1), spawn: { x: 79, y: 17 }, main: true },
  { id: 'knowledge', name: 'Knowledge District', sub: 'Parcours', color: 0xe8c170, rect: block(A, R2), spawn: { x: 12, y: 40 }, main: true },
  { id: 'hq', name: 'Headquarters', sub: 'CV', color: 0xff4fa3, rect: block(B, R3), spawn: { x: 48, y: 65 }, main: true },
  { id: 'comms', name: 'Communication Center', sub: 'Contact', color: 0x46e0b0, rect: block(C, R2), spawn: { x: 78, y: 41 }, main: true },
  { id: 'park', name: 'Neon Park', sub: 'Espace vert', color: 0x5f9c6e, rect: block(B, R1), spawn: { x: 47, y: 17 }, main: false },
  { id: 'market', name: 'Market Street', sub: 'Commerces', color: 0xb07a4a, rect: block(A, R3), spawn: { x: 14, y: 61 }, main: false },
  { id: 'parking', name: 'Parking Sud', sub: 'Stationnement', color: 0x7a8698, rect: block(C, R3), spawn: { x: 75, y: 68 }, main: false },
]

/* ---------------- objets de la carte ---------------- */
export type Building = {
  x: number
  y: number
  w: number
  h: number
  roof: Roof
  wall: Wall
  doors: number[]
  label?: string
  color?: number
  antenna?: boolean
}
export type PlacedProp = { kind: PropKind; x: number; y: number; flip?: boolean; solid?: boolean }
export type PlacedSign = { kind: SignKind; x: number; y: number }
export type HoloKind = 'board' | 'screen' | 'map' | 'welcome'
export type Action =
  | { type: 'panel'; panel: PanelId; arg?: string }
  | { type: 'talk'; npc: string }
  | { type: 'secret'; id: string; panel: PanelId; arg?: string }
export type Interactable = {
  id: string
  label: string
  x: number // tuile
  y: number
  look: { prop: PropKind } | { holo: HoloKind; w: number; h: number; color: number; title?: string }
  action: Action
}
export type Facing = 'down' | 'left' | 'right' | 'up'
export type Npc = { id: string; name: string; row: number; x: number; y: number; facing: Facing; wander?: number }

export type CityMap = {
  ground: number[][]
  walls: number[][]
  overlay: number[][]
  buildings: Building[]
  windows: { x: number; y: number; tile: number }[]
  props: PlacedProp[]
  signs: PlacedSign[]
  interactables: Interactable[]
  npcs: Npc[]
  solids: Rect[] // en tuiles, en plus des bâtiments et accessoires
  labels: { text: string; x: number; y: number; color: number }[]
}

export function buildCity(): CityMap {
  const grid = (v: number) => Array.from({ length: MAP_H }, () => Array<number>(MAP_W).fill(v))
  const ground = grid(G.side)
  const walls = grid(-1)
  const overlay = grid(-1)
  const m: CityMap = { ground, walls, overlay, buildings: [], windows: [], props: [], signs: [], interactables: [], npcs: [], solids: [], labels: [] }

  // pseudo-aléatoire déterministe : la ville est identique à chaque visite
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const grassy = () => (rnd() < 0.3 ? G.grass2 : G.grass)

  const fill = (r: Rect, tile: number | (() => number)) => {
    for (let y = r.y; y < r.y + r.h; y++)
      for (let x = r.x; x < r.x + r.w; x++)
        if (y >= 0 && y < MAP_H && x >= 0 && x < MAP_W) ground[y][x] = typeof tile === 'function' ? tile() : tile
  }

  /* routes : 3 tuiles de large, pointillés au centre */
  const hRoads = [22, 46]
  const vRoads = [30, 62]
  for (const y of hRoads) {
    fill({ x: 0, y, w: MAP_W, h: 3 }, G.asphalt)
    for (let x = 0; x < MAP_W; x += 2) ground[y + 1][x] = G.dashH
  }
  for (const x of vRoads) {
    fill({ x, y: 0, w: 3, h: MAP_H }, G.asphalt)
    for (let y = 0; y < MAP_H; y += 2) ground[y][x + 1] = G.dashV
  }
  for (const y of hRoads) for (const x of vRoads) fill({ x, y, w: 3, h: 3 }, G.asphalt)
  // passages piétons autour des carrefours
  for (const y of hRoads)
    for (const x of vRoads)
      for (let i = 0; i < 3; i++) {
        ground[y + i][x - 2] = G.zebraV
        ground[y + i][x + 4] = G.zebraV
        ground[y - 2][x + i] = G.zebraH
        ground[y + 4][x + i] = G.zebraH
      }

  const building = (b: Building) => {
    m.buildings.push(b)
    const [l, mid, r] = WALLS[b.wall]
    for (let row = 0; row < 2; row++) {
      const y = b.y + b.h - 2 + row
      for (let x = b.x; x < b.x + b.w; x++) walls[y][x] = t(x === b.x ? l : x === b.x + b.w - 1 ? r : mid, 9 + row)
    }
    const [dc, dr] = DOORS[b.wall]
    for (const d of b.doors) {
      overlay[b.y + b.h - 2][b.x + d] = t(dc, dr)
      overlay[b.y + b.h - 1][b.x + d] = t(dc, dr + 1)
    }
    // fenêtres sur la rangée haute de la façade, en évitant les portes
    for (let x = b.x + 1; x < b.x + b.w - 1; x += 2) {
      if (b.doors.some((d) => Math.abs(b.x + d - x) <= 1)) continue
      m.windows.push({ x, y: b.y + b.h - 2, tile: WINDOWS[b.wall] })
    }
    if (b.label) m.labels.push({ text: b.label, x: b.x + b.w / 2, y: b.y + b.h - 2.5, color: b.color ?? 0x4fd1e8 })
  }
  const prop = (kind: PropKind, x: number, y: number, extra: Partial<PlacedProp> = {}) =>
    m.props.push({ kind, x, y, solid: true, ...extra })
  const sign = (kind: SignKind, x: number, y: number) => {
    m.signs.push({ kind, x, y })
    // une enseigne posée sur une façade remplace les fenêtres qu'elle recouvre
    const w = SIGNS[kind].w / TILE
    const h = SIGNS[kind].h / TILE
    m.windows = m.windows.filter((wd) => !(wd.y >= y && wd.y < y + h && wd.x >= x && wd.x < x + w))
  }
  const interact = (i: Interactable) => m.interactables.push(i)
  const npc = (n: Npc) => m.npcs.push(n)
  const lamps = (pts: [number, number][], kind: PropKind = 'lamp') => pts.forEach(([x, y]) => prop(kind, x, y))
  const trees = (pts: [number, number][]) => pts.forEach(([x, y], i) => prop((['tree', 'treeB', 'treeC'] as const)[i % 3], x, y))

  /* ---------- bordure nord : immeubles le long du bord de la carte ---------- */
  building({ x: 0, y: 0, w: 30, h: 4, roof: 'gray', wall: 'stone', doors: [] })
  building({ x: 33, y: 0, w: 29, h: 4, roof: 'red', wall: 'brick', doors: [] })
  building({ x: 65, y: 0, w: 31, h: 4, roof: 'light', wall: 'glass', doors: [] })

  /* ---------- DATA LAB (nord-ouest) ---------- */
  building({ x: 2, y: 4, w: 17, h: 6, roof: 'light', wall: 'glass', doors: [4], label: 'DATA LAB', color: 0x4fd1e8 })
  sign('teal', 9, 8)
  building({ x: 21, y: 4, w: 7, h: 6, roof: 'gray', wall: 'stone', doors: [3] })
  sign('vertical', 26, 8)
  fill({ x: 2, y: 11, w: 26, h: 9 }, G.plaza)
  interact({ id: 'lab-computer', label: 'Ordinateur : programmation', x: 6, y: 13, look: { prop: 'terminal' }, action: { type: 'panel', panel: 'skills', arg: 'dev' } })
  interact({ id: 'lab-dashboard', label: 'Tableau de bord : Data Science', x: 11, y: 13, look: { holo: 'screen', w: 2, h: 2, color: 0x4fd1e8, title: 'DATA' }, action: { type: 'panel', panel: 'skills', arg: 'data' } })
  interact({ id: 'lab-library', label: 'Bibliothèque : outils et frameworks', x: 16, y: 13, look: { prop: 'drawers' }, action: { type: 'panel', panel: 'skills', arg: 'tools' } })
  interact({ id: 'lab-ml', label: 'Laboratoire de Machine Learning', x: 21, y: 13, look: { prop: 'server' }, action: { type: 'panel', panel: 'skills', arg: 'ml' } })
  prop('server', 20, 13)
  prop('server', 22, 13)
  interact({ id: 'lab-certs', label: 'Tableau des certifications', x: 26, y: 13, look: { holo: 'board', w: 2, h: 2, color: 0x9d7bff, title: 'CERT' }, action: { type: 'panel', panel: 'certifications' } })
  npc({ id: 'researcher', name: 'Dr. Lina, chercheuse en Data Science', row: 2, x: 13, y: 17, facing: 'down', wander: 2 })
  lamps([[3, 19], [27, 19], [3, 11], [27, 11]])
  prop('bench', 8, 18)
  prop('bench', 18, 18)
  prop('pot', 2, 15)
  prop('pot', 27, 16)

  /* ---------- NEON PARK (nord) ---------- */
  fill({ x: 35, y: 5, w: 25, h: 15 }, grassy)
  fill({ x: 35, y: 12, w: 25, h: 2 }, G.cobble)
  fill({ x: 46, y: 5, w: 3, h: 15 }, G.cobble)
  prop('fountain', 45, 9)
  trees([[36, 6], [39, 5], [42, 7], [52, 6], [55, 5], [36, 16], [40, 17], [53, 16], [57, 18], [43, 18], [59, 15]])
  trees([[57, 6], [58, 8], [56, 9], [59, 10]])
  prop('statue', 38, 11)
  prop('bench', 44, 15)
  prop('bench', 50, 15)
  prop('bench', 51, 8)
  lamps([[45, 14], [50, 14], [36, 14], [59, 13]])
  // easter egg : un distributeur qui répond en HTTP
  interact({ id: 'teapot', label: 'Distributeur de boissons', x: 54, y: 19, look: { prop: 'vendGreen' }, action: { type: 'panel', panel: 'note', arg: 'teapot' } })
  prop('vendOrange', 55, 19)
  // personnage caché derrière les arbres du coin nord-est
  npc({ id: 'hidden', name: 'Byte, habitant discret', row: 8, x: 59, y: 5, facing: 'left' })

  /* ---------- PROJECT DISTRICT (nord-est) ---------- */
  building({ x: 67, y: 4, w: 27, h: 6, roof: 'beige', wall: 'sand', doors: [13], label: 'PROJECT DISTRICT', color: 0x9d7bff })
  sign('orange', 70, 8)
  sign('textTeal', 88, 8)
  fill({ x: 67, y: 11, w: 27, h: 9 }, G.cobble)
  projects.forEach((p, i) => {
    interact({
      id: `project-${p.id}`,
      label: `Projet : ${p.title}`,
      x: 70 + (i % 4) * 5,
      y: 13 + Math.floor(i / 4) * 4,
      look: { prop: 'kiosk' },
      action: { type: 'panel', panel: 'projects', arg: p.id },
    })
  })
  interact({ id: 'project-archive', label: 'Archive des projets (filtres)', x: 91, y: 13, look: { holo: 'board', w: 2, h: 2, color: 0x9d7bff, title: 'ARCHIVE' }, action: { type: 'panel', panel: 'projects' } })
  npc({ id: 'dev', name: 'Sam, collègue développeur', row: 3, x: 88, y: 18, facing: 'left', wander: 2 })
  lamps([[67, 12], [93, 18], [67, 19], [87, 12]])
  prop('pot', 93, 11)

  /* ---------- KNOWLEDGE DISTRICT (ouest) ---------- */
  building({ x: 2, y: 26, w: 18, h: 8, roof: 'red', wall: 'brick', doors: [8], label: 'KNOWLEDGE', color: 0xe8c170 })
  sign('green', 4, 32)
  sign('textOrange', 14, 32)
  building({ x: 22, y: 26, w: 6, h: 7, roof: 'beige', wall: 'sand', doors: [2] })
  fill({ x: 2, y: 35, w: 26, h: 9 }, G.sand)
  interact({ id: 'kn-diplomas', label: 'Archives : formation', x: 6, y: 37, look: { holo: 'board', w: 2, h: 2, color: 0xe8c170, title: 'BUT' }, action: { type: 'panel', panel: 'journey', arg: 'formation' } })
  interact({ id: 'kn-registry', label: 'Registre du parcours', x: 12, y: 37, look: { prop: 'drawers' }, action: { type: 'panel', panel: 'journey' } })
  interact({ id: 'kn-engagement', label: 'Mur des engagements', x: 18, y: 37, look: { holo: 'board', w: 2, h: 2, color: 0x46e0b0, title: 'SCOUT' }, action: { type: 'panel', panel: 'journey', arg: 'engagement' } })
  npc({ id: 'archivist', name: 'Marthe, archiviste', row: 7, x: 23, y: 39, facing: 'left', wander: 1 })
  lamps([[3, 36], [27, 36], [3, 43], [27, 43]])
  prop('bench', 9, 42)
  prop('bench', 16, 42)
  trees([[25, 34], [28, 40]])

  /* ---------- CENTRAL DISTRICT (centre) ---------- */
  fill({ x: 35, y: 27, w: 25, h: 17 }, G.side)
  fill({ x: 44, y: 32, w: 7, h: 6 }, G.cobble)
  interact({ id: 'welcome', label: 'Panneau « Welcome to Data City »', x: 47, y: 29, look: { holo: 'welcome', w: 9, h: 2, color: 0x4fd1e8 }, action: { type: 'panel', panel: 'controls' } })
  npc({ id: 'gabriel', name: 'Gabriel', row: 1, x: 47, y: 34, facing: 'down' })
  interact({ id: 'controls-terminal', label: 'Terminal : commandes', x: 40, y: 33, look: { prop: 'atm' }, action: { type: 'panel', panel: 'controls' } })
  interact({ id: 'city-map', label: 'Carte holographique de la ville', x: 55, y: 33, look: { holo: 'map', w: 3, h: 2, color: 0x4fd1e8, title: 'MAP' }, action: { type: 'panel', panel: 'map' } })
  interact({ id: 'public-terminal', label: 'Terminal public', x: 57, y: 41, look: { prop: 'terminal' }, action: { type: 'panel', panel: 'terminal' } })
  npc({ id: 'guide', name: 'Nox, informaticien de garde', row: 6, x: 40, y: 39, facing: 'right', wander: 2 })
  lamps([[36, 28], [59, 28], [36, 43], [59, 43]], 'streetlight')
  lamps([[43, 32], [51, 32], [43, 37], [51, 37]])
  prop('bench', 38, 36)
  prop('bench', 55, 37)
  prop('pot', 35, 32)
  prop('pot', 59, 32)
  prop('pot', 35, 39)
  prop('bin', 52, 42)

  /* ---------- COMMUNICATION CENTER (est) ---------- */
  building({ x: 67, y: 26, w: 16, h: 8, roof: 'gray', wall: 'stone', doors: [7], label: 'COMMS', color: 0x46e0b0, antenna: true })
  sign('teal', 69, 32)
  sign('textTeal', 79, 32)
  building({ x: 85, y: 26, w: 9, h: 7, roof: 'light', wall: 'glass', doors: [4] })
  fill({ x: 67, y: 35, w: 27, h: 9 }, G.plaza)
  interact({ id: 'mailbox', label: 'Boîte aux lettres numérique : e-mail', x: 70, y: 38, look: { prop: 'mailbox' }, action: { type: 'panel', panel: 'contact', arg: 'email' } })
  interact({ id: 'linkedin-terminal', label: 'Terminal : LinkedIn', x: 75, y: 38, look: { prop: 'terminal' }, action: { type: 'panel', panel: 'contact', arg: 'linkedin' } })
  interact({ id: 'github-panel', label: 'Panneau : GitHub', x: 80, y: 38, look: { holo: 'board', w: 2, h: 2, color: 0x46e0b0, title: 'GIT' }, action: { type: 'panel', panel: 'contact', arg: 'github' } })
  interact({ id: 'contact-console', label: 'Console : envoyer un message', x: 86, y: 38, look: { prop: 'kiosk' }, action: { type: 'panel', panel: 'contact', arg: 'form' } })
  npc({ id: 'entrepreneur', name: 'Inès, entrepreneuse', row: 4, x: 90, y: 41, facing: 'left', wander: 2 })
  lamps([[67, 36], [93, 36], [67, 43], [93, 43]])
  prop('hydrant', 84, 35)

  /* ---------- MARKET STREET (sud-ouest) ---------- */
  building({ x: 2, y: 50, w: 8, h: 6, roof: 'red', wall: 'brick', doors: [2] })
  building({ x: 11, y: 50, w: 8, h: 6, roof: 'beige', wall: 'sand', doors: [5] })
  building({ x: 20, y: 50, w: 8, h: 6, roof: 'gray', wall: 'stone', doors: [2] })
  sign('textOrange', 6, 54)
  sign('green', 12, 54)
  sign('textTeal', 24, 54)
  fill({ x: 2, y: 57, w: 26, h: 2 }, G.cobble)
  ;([[4, 58], [8, 58], [15, 58], [19, 58], [24, 58]] as [number, number][]).forEach(([x, y], i) => prop(i % 2 ? 'stall' : 'stallB', x, y))
  prop('crate', 6, 60)
  prop('boxes', 7, 60)
  prop('barrel', 22, 60)
  prop('bin', 27, 60)
  fill({ x: 2, y: 63, w: 26, h: 7 }, G.concrete)
  ;([[3, 64, 'carGreen'], [9, 64, 'carOrange'], [19, 64, 'carGray'], [3, 68, 'carGray'], [13, 68, 'carGreen'], [23, 68, 'carOrange']] as [number, number, PropKind][]).forEach(
    ([x, y, k]) => prop(k, x, y, { flip: x > 12 }),
  )
  lamps([[2, 61], [14, 61], [27, 61]], 'streetlight')

  /* ---------- HEADQUARTERS (sud) ---------- */
  building({ x: 37, y: 50, w: 21, h: 9, roof: 'light', wall: 'glass', doors: [10], label: 'HEADQUARTERS', color: 0xff4fa3 })
  sign('vertical', 39, 56)
  sign('vertical', 55, 56)
  fill({ x: 35, y: 60, w: 25, h: 10 }, G.plaza)
  interact({ id: 'hq-computer', label: 'Ordinateur du bureau : CV', x: 45, y: 62, look: { prop: 'terminal' }, action: { type: 'panel', panel: 'resume' } })
  interact({ id: 'hq-folder', label: 'Dossier personnel : CV', x: 51, y: 62, look: { prop: 'drawers' }, action: { type: 'panel', panel: 'resume' } })
  npc({ id: 'recruiter', name: 'Claire, recruteuse', row: 5, x: 55, y: 66, facing: 'left', wander: 1 })
  lamps([[36, 61], [59, 61], [36, 69], [59, 69]], 'streetlight')
  prop('pot', 40, 64)
  prop('pot', 56, 63)
  prop('bench', 42, 68)
  prop('bench', 52, 68)

  /* ---------- PARKING SUD + salle secrète (sud-est) ---------- */
  building({ x: 67, y: 50, w: 18, h: 6, roof: 'gray', wall: 'stone', doors: [3, 14] })
  fill({ x: 66, y: 57, w: 20, h: 13 }, G.concrete)
  for (let x = 67; x < 85; x += 4) ground[57][x] = G.parkP
  ;([[67, 59, 'carGray'], [71, 59, 'carOrange'], [79, 59, 'carGreen'], [67, 63, 'carGreen'], [75, 63, 'carGray'], [81, 63, 'carOrange']] as [number, number, PropKind][]).forEach(
    ([x, y, k]) => prop(k, x, y, { flip: x > 74 }),
  )
  prop('cone', 73, 67)
  prop('cone', 76, 67)
  prop('tires', 84, 66)
  lamps([[66, 57], [85, 57]], 'streetlight')
  // salle secrète : enceinte murée x 87-94, y 51-68 ; brèche côté est (x 94, y 64),
  // accessible en contournant le parking par le sud puis par l'allée est.
  const room: Rect = { x: 87, y: 51, w: 8, h: 18 }
  fill({ x: room.x + 1, y: room.y + 1, w: room.w - 2, h: room.h - 2 }, G.plaza)
  for (let y = room.y; y < room.y + room.h; y++)
    for (let x = room.x; x < room.x + room.w; x++) {
      const edge = x === room.x || x === room.x + room.w - 1 || y === room.y || y === room.y + room.h - 1
      const gap = x === room.x + room.w - 1 && y === 64
      if (edge && !gap) {
        walls[y][x] = t(6, y === room.y + room.h - 1 ? 10 : 9)
        m.solids.push({ x, y, w: 1, h: 1 })
      }
    }
  fill({ x: 86, y: 69, w: 10, h: 3 }, G.concrete)
  fill({ x: 95, y: 51, w: 1, h: 18 }, G.concrete)
  ;[89, 90, 91, 92].forEach((x) => prop('server', x, 53))
  prop('server', 89, 57)
  prop('server', 92, 57)
  interact({ id: 'secret-root', label: 'Serveur racine', x: 90, y: 62, look: { holo: 'screen', w: 2, h: 2, color: 0xff4fa3, title: 'ROOT' }, action: { type: 'secret', id: 'room', panel: 'secret' } })

  return m
}

/** Quartier qui contient la tuile (x, y), ou null sur les routes. */
export function districtAt(x: number, y: number): District | null {
  return DISTRICTS.find((d) => x >= d.rect.x && x < d.rect.x + d.rect.w && y >= d.rect.y && y < d.rect.y + d.rect.h) ?? null
}

/** Salle secrète, pour le succès « Root Access » quand on y entre. */
export const SECRET_ROOM: Rect = { x: 88, y: 52, w: 6, h: 16 }
