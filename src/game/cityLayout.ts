/**
 * Plan de Data City : données pures, sans Phaser.
 * Utilisé par la scène (rendu, collisions, interactions) et par la mini-carte React.
 *
 * Unités : tuiles de 16 px. Feuille : public/assets/tiles/city.png (Kenney, 37 colonnes).
 */
import { projects, wings } from '../data/projects'
import type { PanelId } from '../state/store'

export const TILE = 16
/** La ville (un seul quartier) occupe x 0-59 ; l'intérieur de la maison est rangé à part, en x 70-105. */
export const MAP_W = 60
export const MAP_H = 44
export const WORLD_W = 106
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
  fountain: { x: 26 * TILE, y: 4 * TILE, w: 58, h: 48, base: 44 },
} satisfies Record<string, PropDef>
export type PropKind = keyof typeof PROPS

/** Voitures (rectangles exacts en px) : de profil (tournée vers la gauche), vue de dessus montante et descendante. */
export const CARS = {
  green: { side: [503, 264, 36, 24], up: [501, 290, 22, 29], down: [533, 290, 22, 29] },
  gray: { side: [503, 328, 36, 24], up: [501, 354, 22, 29], down: [533, 354, 22, 29] },
  orange: { side: [503, 392, 36, 24], up: [501, 418, 22, 29], down: [533, 418, 22, 29] },
} as const
export type CarColor = keyof typeof CARS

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

/* ---------------- zones et lieux ---------------- */
export type Rect = { x: number; y: number; w: number; h: number }
export type Area = 'city' | 'house'

/** Limites des deux espaces (en tuiles) : la caméra reste dans l'espace courant. */
export const AREAS: Record<Area, Rect> = {
  city: { x: 0, y: 0, w: MAP_W, h: MAP_H },
  house: { x: 70, y: 0, w: 36, h: 20 },
}
const HX = AREAS.house.x

/** Zones nommées (HUD, succès). La première qui contient la tuile l'emporte. */
export type Zone = { id: string; name: string; color: number; rect: Rect; area: Area }
export const ZONES: Zone[] = [
  { id: 'servers', name: 'Salle des serveurs', color: 0xff4fa3, rect: { x: 45, y: 30, w: 9, h: 8 }, area: 'city' },
  ...wings.map((w, i) => ({
    id: `wing-${w.id}`,
    name: `Aile : ${w.title}`,
    color: w.color as number,
    rect: { x: HX + 1 + i * 12, y: 2, w: 11, h: 10 },
    area: 'house' as const,
  })),
  { id: 'house', name: 'Maison des projets', color: 0x9d7bff, rect: { x: HX + 1, y: 12, w: 34, h: 7 }, area: 'house' },
  { id: 'plaza', name: 'Data City', color: 0xffa24c, rect: { x: 3, y: 0, w: 54, h: 41 }, area: 'city' },
]
export const WING_ZONES = wings.map((w) => `wing-${w.id}`)

/** Lieux proposés par la carte et la commande goto du terminal. */
export type Place = { id: string; name: string; sub: string; spawn: { x: number; y: number }; color: number }
export const PLACES: Place[] = [
  { id: 'plaza', name: 'Place centrale', sub: 'Gabriel, accueil', spawn: { x: 29, y: 24 }, color: 0xffa24c },
  { id: 'house', name: 'Maison des projets', sub: 'Trois ailes de projets', spawn: { x: HX + 17, y: 16 }, color: 0x9d7bff },
  { id: 'skills', name: 'Compétences et certifications', sub: 'À gauche de la place', spawn: { x: 12, y: 18 }, color: 0x4fd1e8 },
  { id: 'journey', name: 'Parcours et CV', sub: 'En bas à gauche', spawn: { x: 12, y: 33 }, color: 0xe8c170 },
  { id: 'contact', name: 'Contact et journal', sub: 'À droite de la place', spawn: { x: 48, y: 18 }, color: 0x46e0b0 },
]

/** Porte de la maison : côté place (sous la façade) et côté intérieur (paillasson). */
export const HOUSE_DOOR = { x: 30, y: 9 }
export const HOUSE_EXIT = { x: HX + 17, y: 18, w: 2 }
export const OUTSIDE_SPAWN = { x: 30.5, y: 11 }
export const INSIDE_SPAWN = { x: HX + 18, y: 17 }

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
  | { type: 'door'; to: Area }
export type Interactable = {
  id: string
  label: string
  x: number // tuile
  y: number
  look: { prop: PropKind } | { holo: HoloKind; w: number; h: number; color: number; title?: string } | { none: true; w: number }
  action: Action
}
export type Facing = 'down' | 'left' | 'right' | 'up'
export type Npc = { id: string; name: string; row: number; x: number; y: number; facing: Facing; wander?: number }
export type Light = { x: number; y: number; color: number; radius: number; intensity: number }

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
  wallTops: Rect[] // murs intérieurs vus du dessus
  labels: { text: string; x: number; y: number; color: number }[]
  lights: Light[] // en tuiles
}

export function buildCity(): CityMap {
  const grid = (v: number) => Array.from({ length: MAP_H }, () => Array<number>(WORLD_W).fill(v))
  const ground = grid(-1)
  const walls = grid(-1)
  const overlay = grid(-1)
  const m: CityMap = {
    ground,
    walls,
    overlay,
    buildings: [],
    windows: [],
    props: [],
    signs: [],
    interactables: [],
    npcs: [],
    solids: [],
    wallTops: [],
    labels: [],
    lights: [],
  }

  const fill = (r: Rect, tile: number) => {
    for (let y = r.y; y < r.y + r.h; y++)
      for (let x = r.x; x < r.x + r.w; x++) if (y >= 0 && y < MAP_H && x >= 0 && x < WORLD_W) ground[y][x] = tile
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
    for (let x = b.x + 1; x < b.x + b.w - 1; x += 2) {
      if (b.doors.some((d) => Math.abs(b.x + d - x) <= 1)) continue
      m.windows.push({ x, y: b.y + b.h - 2, tile: WINDOWS[b.wall] })
    }
    if (b.label) m.labels.push({ text: b.label, x: b.x + b.w / 2, y: b.y + b.h - 2.5, color: b.color ?? 0x4fd1e8 })
  }
  const prop = (kind: PropKind, x: number, y: number, extra: Partial<PlacedProp> = {}) => m.props.push({ kind, x, y, solid: true, ...extra })
  const sign = (kind: SignKind, x: number, y: number) => {
    m.signs.push({ kind, x, y })
    const w = SIGNS[kind].w / TILE
    const h = SIGNS[kind].h / TILE
    m.windows = m.windows.filter((wd) => !(wd.y >= y && wd.y < y + h && wd.x >= x && wd.x < x + w))
  }
  const interact = (i: Interactable) => m.interactables.push(i)
  const npc = (n: Npc) => m.npcs.push(n)
  const lamps = (pts: [number, number][], kind: PropKind = 'lamp') => pts.forEach(([x, y]) => prop(kind, x, y))
  const trees = (pts: [number, number][]) => pts.forEach(([x, y], i) => prop((['tree', 'treeB', 'treeC'] as const)[i % 3], x, y))
  const wallTop = (r: Rect) => {
    m.wallTops.push(r)
    m.solids.push(r)
  }

  /* ===================== LA VILLE (x 0-59) ===================== */
  fill(AREAS.city, G.side)

  // routes à gauche, à droite et en bas (pas au-dessus)
  fill({ x: 0, y: 0, w: 3, h: MAP_H }, G.asphalt)
  fill({ x: MAP_W - 3, y: 0, w: 3, h: MAP_H }, G.asphalt)
  fill({ x: 0, y: MAP_H - 3, w: MAP_W, h: 3 }, G.asphalt)
  for (let y = 0; y < MAP_H - 3; y += 2) {
    ground[y][1] = G.dashV
    ground[y][MAP_W - 2] = G.dashV
  }
  for (let x = 4; x < MAP_W - 3; x += 2) ground[MAP_H - 2][x] = G.dashH
  for (let i = 0; i < 3; i++) {
    ground[MAP_H - 3 + i][28] = G.zebraV
    ground[MAP_H - 3 + i][31] = G.zebraV
    ground[20][i] = G.zebraH
    ground[20][MAP_W - 3 + i] = G.zebraH
  }

  // fond nord : maison des projets au centre, immeubles de part et d'autre
  building({ x: 3, y: 0, w: 15, h: 7, roof: 'red', wall: 'brick', doors: [4, 11] })
  building({ x: 20, y: 0, w: 20, h: 10, roof: 'beige', wall: 'sand', doors: [HOUSE_DOOR.x - 20], label: 'MAISON DES PROJETS', color: 0x9d7bff })
  building({ x: 42, y: 0, w: 15, h: 7, roof: 'light', wall: 'glass', doors: [5] })
  sign('green', 6, 5)
  sign('orange', 23, 8)
  sign('textTeal', 35, 8)
  sign('teal', 47, 5)
  interact({ id: 'house-door', label: 'Entrer : maison des projets', x: HOUSE_DOOR.x, y: HOUSE_DOOR.y, look: { none: true, w: 1 }, action: { type: 'door', to: 'house' } })

  // allées et place
  fill({ x: 28, y: 10, w: 4, h: 31 }, G.cobble)
  fill({ x: 22, y: 16, w: 16, h: 12 }, G.cobble)
  fill({ x: 6, y: 12, w: 13, h: 9 }, G.plaza)
  fill({ x: 6, y: 27, w: 13, h: 10 }, G.sand)
  fill({ x: 41, y: 12, w: 14, h: 15 }, G.plaza)

  // accueil
  npc({ id: 'gabriel', name: 'Gabriel', row: 1, x: 29, y: 20, facing: 'down' })
  npc({ id: 'guide', name: 'Nox, informaticien de garde', row: 6, x: 35, y: 24, facing: 'left', wander: 2 })
  interact({ id: 'welcome', label: 'Panneau « Welcome to Data City »', x: 29, y: 36, look: { holo: 'welcome', w: 9, h: 2, color: 0x4fd1e8 }, action: { type: 'panel', panel: 'map' } })

  // à gauche : compétences, certifications
  interact({ id: 'skills', label: 'Terminal : compétences', x: 9, y: 15, look: { holo: 'screen', w: 3, h: 2, color: 0x4fd1e8, title: 'COMPÉTENCES' }, action: { type: 'panel', panel: 'skills' } })
  interact({ id: 'certifications', label: 'Panneau : certifications', x: 15, y: 15, look: { holo: 'board', w: 3, h: 2, color: 0x9d7bff, title: 'CERTIFS' }, action: { type: 'panel', panel: 'certifications' } })
  npc({ id: 'researcher', name: 'Dr. Lina, chercheuse en Data Science', row: 2, x: 12, y: 19, facing: 'down', wander: 1 })

  // en bas à gauche : parcours et CV
  interact({ id: 'journey', label: 'Registre : parcours', x: 9, y: 30, look: { holo: 'board', w: 3, h: 2, color: 0xe8c170, title: 'PARCOURS' }, action: { type: 'panel', panel: 'journey' } })
  interact({ id: 'resume', label: 'Poste de travail : CV', x: 15, y: 30, look: { prop: 'terminal' }, action: { type: 'panel', panel: 'resume' } })
  npc({ id: 'archivist', name: 'Marthe, archiviste', row: 7, x: 8, y: 34, facing: 'right', wander: 1 })
  npc({ id: 'recruiter', name: 'Claire, recruteuse', row: 5, x: 17, y: 34, facing: 'left', wander: 1 })

  // à droite : contact, journal des missions, commandes
  interact({ id: 'contact', label: 'Antenne : me contacter', x: 44, y: 15, look: { holo: 'board', w: 3, h: 2, color: 0x46e0b0, title: 'CONTACT' }, action: { type: 'panel', panel: 'contact' } })
  interact({ id: 'journal', label: 'Panneau : journal des missions', x: 51, y: 15, look: { holo: 'board', w: 3, h: 2, color: 0xffa24c, title: 'MISSIONS' }, action: { type: 'panel', panel: 'journal' } })
  interact({ id: 'controls', label: 'Panneau : commandes', x: 51, y: 23, look: { holo: 'board', w: 3, h: 2, color: 0x4fd1e8, title: 'COMMANDES' }, action: { type: 'panel', panel: 'controls' } })
  interact({ id: 'public-terminal', label: 'Terminal public', x: 44, y: 23, look: { prop: 'atm' }, action: { type: 'panel', panel: 'terminal' } })
  npc({ id: 'entrepreneur', name: 'Inès, entrepreneuse', row: 4, x: 47, y: 19, facing: 'down', wander: 1 })

  // salle des serveurs : enceinte murée, brèche côté est (x 54, y 34), accès par l'allée le long de la route
  const room: Rect = { x: 44, y: 29, w: 11, h: 10 }
  fill({ x: room.x + 1, y: room.y + 1, w: room.w - 2, h: room.h - 2 }, G.plaza)
  for (let y = room.y; y < room.y + room.h; y++)
    for (let x = room.x; x < room.x + room.w; x++) {
      const edge = x === room.x || x === room.x + room.w - 1 || y === room.y || y === room.y + room.h - 1
      if (edge && !(x === room.x + room.w - 1 && y === 34)) {
        walls[y][x] = t(6, y === room.y + room.h - 1 ? 10 : 9)
        m.solids.push({ x, y, w: 1, h: 1 })
      }
    }
  ;[46, 47, 48, 50, 51, 52].forEach((x) => prop('server', x, 31))
  interact({ id: 'secret-root', label: 'Serveur racine', x: 49, y: 35, look: { holo: 'screen', w: 2, h: 2, color: 0xff4fa3, title: 'ROOT' }, action: { type: 'secret', id: 'room', panel: 'secret' } })

  // easter eggs : distributeur HTTP 418, habitant caché dans l'allée nord-est
  interact({ id: 'teapot', label: 'Distributeur de boissons', x: 4, y: 24, look: { prop: 'vendGreen' }, action: { type: 'panel', panel: 'note', arg: 'teapot' } })
  prop('vendOrange', 5, 24)
  npc({ id: 'hidden', name: 'Byte, habitant discret', row: 8, x: 40, y: 2, facing: 'down' })
  prop('treeB', 41, 8)
  prop('pot', 40, 10)

  // mobilier et éclairage
  lamps([[4, 12], [55, 12], [4, 39], [55, 39]], 'streetlight')
  lamps([[26, 17], [33, 17], [26, 27], [33, 27], [27, 12], [32, 12], [27, 33], [32, 33]])
  trees([[4, 17], [21, 13], [38, 13], [4, 30], [21, 38], [38, 38], [21, 30], [38, 30]])
  prop('bench', 23, 22)
  prop('bench', 36, 22)
  prop('bench', 9, 25)
  prop('bench', 47, 26)
  prop('pot', 19, 13)
  prop('pot', 40, 13)
  prop('bin', 24, 39)
  prop('bin', 35, 39)
  prop('hydrant', 42, 39)

  /* ===================== INTÉRIEUR DE LA MAISON (x 70-105) ===================== */
  const H = AREAS.house
  // mur du fond vu de l'intérieur, avec fenêtres éclairées
  for (let row = 0; row < 2; row++)
    for (let x = H.x; x < H.x + H.w; x++) walls[row][x] = t(x === H.x ? 1 : x === H.x + H.w - 1 ? 3 : 2, 9 + row)
  m.solids.push({ x: H.x, y: 0, w: H.w, h: 2 })
  // murs latéraux, cloisons entre les ailes, mur du bas percé de la porte
  wallTop({ x: H.x, y: 2, w: 1, h: H.h - 2 })
  wallTop({ x: H.x + H.w - 1, y: 2, w: 1, h: H.h - 2 })
  wallTop({ x: H.x + 12, y: 2, w: 1, h: 9 })
  wallTop({ x: H.x + 24, y: 2, w: 1, h: 9 })
  wallTop({ x: H.x, y: H.h - 1, w: 17, h: 1 })
  wallTop({ x: H.x + 19, y: H.h - 1, w: H.w - 19, h: 1 })
  // tout ce qui entoure l'intérieur est infranchissable
  m.solids.push({ x: MAP_W, y: 0, w: H.x - MAP_W, h: MAP_H }, { x: H.x, y: H.h, w: H.w, h: MAP_H - H.h })

  const floors = [G.sand, G.plaza, G.side]
  wings.forEach((w, i) => {
    const left = H.x + 1 + i * 12
    const width = i === 2 ? 10 : 11
    fill({ x: left, y: 2, w: width, h: 10 }, floors[i])
    m.labels.push({ text: w.title.toUpperCase(), x: left + width / 2, y: 0.9, color: w.color })
    m.lights.push({ x: left + width / 2, y: 7, color: w.color, radius: 120, intensity: 0.9 })
    interact({
      id: `wing-board-${w.id}`,
      label: `Aile : ${w.title}`,
      x: left + Math.floor(width / 2),
      y: 4,
      look: { holo: 'board', w: 3, h: 2, color: w.color, title: w.short },
      action: { type: 'panel', panel: 'projects', arg: `wing:${w.id}` },
    })
    projects
      .filter((p) => p.wing === w.id)
      .slice(0, 6)
      .forEach((p, k) =>
        interact({
          id: `project-${p.id}`,
          label: `Projet : ${p.title}`,
          x: left + 2 + (k % 3) * 3,
          y: 8 + Math.floor(k / 3) * 3,
          look: { prop: 'kiosk' },
          action: { type: 'panel', panel: 'projects', arg: p.id },
        }),
      )
  })
  // hall et sortie
  fill({ x: H.x + 1, y: 12, w: H.w - 2, h: 7 }, G.cobble)
  fill({ x: H.x + 17, y: H.h - 1, w: 2, h: 1 }, G.cobble)
  m.lights.push({ x: H.x + 18, y: 15, color: 0xffd7a0, radius: 140, intensity: 0.9 })
  for (const x of [H.x + 3, H.x + 9, H.x + 15, H.x + 21, H.x + 27, H.x + 33]) m.windows.push({ x, y: 0, tile: WINDOWS.brick })
  interact({ id: 'house-exit', label: 'Sortir : retour sur la place', x: HOUSE_EXIT.x, y: HOUSE_EXIT.y, look: { none: true, w: HOUSE_EXIT.w }, action: { type: 'door', to: 'city' } })
  // mobilier : étagères (universitaire), serveurs (data), caisses (autres)
  prop('drawers', H.x + 1, 2)
  prop('drawers', H.x + 11, 2)
  prop('server', H.x + 13, 2)
  prop('server', H.x + 23, 2)
  prop('crate', H.x + 25, 2)
  prop('boxes', H.x + 34, 2)
  prop('pot', H.x + 1, 13)
  prop('pot', H.x + 34, 13)
  prop('bench', H.x + 6, 16)
  prop('bench', H.x + 29, 16)
  npc({ id: 'dev', name: 'Sam, collègue développeur', row: 3, x: H.x + 24, y: 15, facing: 'down', wander: 2 })

  return m
}

/** Zone qui contient la tuile (x, y), ou null (routes). */
export function zoneAt(x: number, y: number): Zone | null {
  return ZONES.find((z) => x >= z.rect.x && x < z.rect.x + z.rect.w && y >= z.rect.y && y < z.rect.y + z.rect.h) ?? null
}
export const areaOf = (tileX: number): Area => (tileX >= AREAS.house.x ? 'house' : 'city')

