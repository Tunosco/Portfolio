/**
 * Plan de Data City : données pures, sans Phaser.
 * Utilisé par la scène (rendu, collisions, interactions) et par la mini-carte React.
 *
 * Unités : tuiles de 16 px. Feuille : public/assets/tiles/city.png (Kenney, 37 colonnes).
 */
import { projects, wings } from '../data/projects'
import type { PanelId } from '../state/store'

export const TILE = 16
/** La place occupe x 0-47, y 0-29 ; les intérieurs des bâtiments sont rangés à part, à droite. */
export const MAP_W = 48
export const MAP_H = 30
export const WORLD_W = 134
export const WORLD_H = 34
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

/* ---------------- espaces, portes, zones ---------------- */
export type Rect = { x: number; y: number; w: number; h: number }
export type Area = 'city' | 'central' | 'jeux' | 'asso'

/** Limites de chaque espace (en tuiles) : la caméra reste dans l'espace courant. */
export const AREAS: Record<Area, Rect> = {
  city: { x: 0, y: 0, w: MAP_W, h: MAP_H },
  // intérieurs alignés de gauche à droite : Développement, Projets, Associatif
  jeux: { x: 56, y: 3, w: 18, h: 12 },
  central: { x: 78, y: 0, w: 30, h: 15 },
  asso: { x: 112, y: 3, w: 18, h: 12 },
}
export const areaOf = (tx: number, ty: number): Area =>
  ((Object.keys(AREAS) as Area[]).find((a) => {
    const r = AREAS[a]
    return tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h
  }) ?? 'city')

/** Bâtiments enterables : porte sur la façade (côté place) et brèche du mur du bas (côté intérieur). */
export type Door = { id: Exclude<Area, 'city'>; name: string; door: { x: number; y: number }; gap: { x: number; y: number } }
const gapOf = (a: Rect) => ({ x: a.x + Math.floor(a.w / 2) - 1, y: a.y + a.h - 1 })
export const DOORS_IN: Door[] = [
  { id: 'jeux', name: 'Développement', door: { x: 14, y: 9 }, gap: gapOf(AREAS.jeux) },
  { id: 'central', name: 'Projets universitaires et data', door: { x: 24, y: 8 }, gap: gapOf(AREAS.central) },
  { id: 'asso', name: 'Projets associatifs', door: { x: 34, y: 9 }, gap: gapOf(AREAS.asso) },
]

/** Couloirs entre les intérieurs : Développement ↔ Projets ↔ Associatif, à mi-hauteur des salles. */
const hall = (l: Rect, r: Rect): Rect => ({ x: l.x + l.w, y: AREAS.jeux.y + 5, w: r.x - l.x - l.w, h: 2 })
const HALL_L = hall(AREAS.jeux, AREAS.central)
const HALL_R = hall(AREAS.central, AREAS.asso)
export const CORRIDORS: Rect[] = [HALL_L, HALL_R]
/** Ouvertures percées dans les murs latéraux des salles vers les couloirs. */
export const OPENINGS: { area: Exclude<Area, 'city'>; rect: Rect; label: string }[] = [
  { area: 'jeux', rect: { x: HALL_L.x - 1, y: HALL_L.y, w: 1, h: 2 }, label: 'PROJETS' },
  { area: 'central', rect: { x: HALL_L.x + HALL_L.w, y: HALL_L.y, w: 1, h: 2 }, label: 'DÉVELOPPEMENT' },
  { area: 'central', rect: { x: HALL_R.x - 1, y: HALL_R.y, w: 1, h: 2 }, label: 'ASSOCIATIF' },
  { area: 'asso', rect: { x: HALL_R.x + HALL_R.w, y: HALL_R.y, w: 1, h: 2 }, label: 'PROJETS' },
]
/** Tout le bloc des intérieurs (salles et couloirs) : la caméra y suit le joueur. */
export const INTERIOR: Rect = { x: AREAS.jeux.x, y: 0, w: AREAS.asso.x + AREAS.asso.w - AREAS.jeux.x, h: AREAS.central.h }

/** Salle des serveurs à ciel ouvert, à droite du chemin. */
const SERVER_ROOM: Rect = { x: 28, y: 17, w: 7, h: 6 }

/** Zones nommées (HUD, succès). La première qui contient la tuile l'emporte. */
export type Zone = { id: string; name: string; color: number; rect: Rect; area: Area }
export const ZONES: Zone[] = [
  { id: 'couloirs', name: 'Couloirs', color: 0x9d7bff, rect: HALL_L, area: 'central' },
  { id: 'couloirs', name: 'Couloirs', color: 0x9d7bff, rect: HALL_R, area: 'central' },
  { id: 'servers', name: 'Salle des serveurs', color: 0xff4fa3, rect: SERVER_ROOM, area: 'city' },
  { id: 'central', name: 'Projets universitaires et data', color: 0x9d7bff, rect: AREAS.central, area: 'central' },
  { id: 'jeux', name: 'Développement', color: 0xff4fa3, rect: AREAS.jeux, area: 'jeux' },
  { id: 'asso', name: 'Projets associatifs', color: 0x46e0b0, rect: AREAS.asso, area: 'asso' },
  { id: 'plaza', name: 'Data City', color: 0xffa24c, rect: { x: 3, y: 0, w: MAP_W - 6, h: MAP_H - 3 }, area: 'city' },
]
export const BUILDING_ZONES = ['central', 'jeux', 'asso']

/** Lieux proposés par la carte (téléportation). Coordonnées en tuiles (pieds du joueur). */
export type Place = { id: string; name: string; sub: string; spawn: { x: number; y: number }; color: number }
export const PLACES: Place[] = [
  // premier lieu = point d'arrivée : juste devant Gabriel, face au chemin
  { id: 'plaza', name: 'Entrée de la ville', sub: 'Gabriel, accueil', spawn: { x: 24, y: 24 }, color: 0xffa24c },
  ...DOORS_IN.map((d) => ({
    id: d.id,
    name: d.name,
    sub: d.id === 'central' ? 'Bâtiment central' : d.id === 'jeux' ? 'Bâtiment de gauche' : 'Bâtiment de droite',
    spawn: { x: d.gap.x, y: d.gap.y - 2 },
    color: ZONES.find((z) => z.id === d.id)!.color,
  })),
  { id: 'skills', name: 'Compétences, certifications', sub: 'À gauche du chemin', spawn: { x: 21, y: 17 }, color: 0x4fd1e8 },
  { id: 'missions', name: 'Missions, salle des serveurs', sub: 'À droite du chemin', spawn: { x: 26, y: 15 }, color: 0xffa24c },
  { id: 'contact', name: 'Boîte aux lettres', sub: 'Devant le bâtiment des projets', spawn: { x: 25, y: 11 }, color: 0x46e0b0 },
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
  | { type: 'door'; door: Door['id']; dir: 'in' | 'out' }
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
  bridges: Rect[] // passerelles des couloirs, vues de la ville (au-dessus des ruelles)
}

export function buildCity(): CityMap {
  const grid = (v: number) => Array.from({ length: WORLD_H }, () => Array<number>(WORLD_W).fill(v))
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
    bridges: [],
  }

  const fill = (r: Rect, tile: number) => {
    for (let y = r.y; y < r.y + r.h; y++)
      for (let x = r.x; x < r.x + r.w; x++) if (y >= 0 && y < WORLD_H && x >= 0 && x < WORLD_W) ground[y][x] = tile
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
  const kiosks = (wing: string, x0: number, y0: number, perRow: number, step: number) =>
    projects
      .filter((p) => p.wing === wing)
      .slice(0, perRow * 2)
      .forEach((p, k) =>
        interact({
          id: `project-${p.id}`,
          label: `Projet : ${p.title}`,
          x: x0 + (k % perRow) * step,
          y: y0 + Math.floor(k / perRow) * 3,
          look: { prop: 'kiosk' },
          action: { type: 'panel', panel: 'projects', arg: p.id },
        }),
      )
  const wing = (id: string) => wings.find((w) => w.id === id)!

  /* ===================== LA PLACE (x 0-47, y 0-29) ===================== */
  fill(AREAS.city, G.side)
  // hors de la place et des intérieurs : infranchissable
  m.solids.push({ x: MAP_W, y: 0, w: AREAS.jeux.x - MAP_W, h: WORLD_H }, { x: 0, y: MAP_H, w: MAP_W, h: WORLD_H - MAP_H })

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
    ground[MAP_H - 3 + i][23] = G.zebraV
    ground[MAP_H - 3 + i][24] = G.zebraV
    ground[14][i] = G.zebraH
    ground[14][MAP_W - 3 + i] = G.zebraH
  }

  // les trois bâtiments, resserrés pour tenir ensemble à l'écran ; le central est en retrait
  building({ x: 10, y: 3, w: 8, h: 7, roof: 'red', wall: 'brick', doors: [4], label: 'DÉVELOPPEMENT', color: 0xff4fa3 })
  building({ x: 19, y: 0, w: 10, h: 9, roof: 'beige', wall: 'sand', doors: [5], label: 'PROJETS', color: 0x9d7bff })
  building({ x: 30, y: 3, w: 8, h: 7, roof: 'light', wall: 'glass', doors: [4], label: 'ASSOCIATIF', color: 0x46e0b0 })
  sign('vertical', 16, 8)
  sign('orange', 20, 7)
  sign('textTeal', 26, 7)
  sign('teal', 31, 8)
  for (const d of DOORS_IN)
    interact({ id: `door-${d.id}`, label: `Entrer : ${d.name}`, x: d.door.x, y: d.door.y, look: { none: true, w: 1 }, action: { type: 'door', door: d.id, dir: 'in' } })

  // sols : un chemin qui monte de l'arrivée (en bas) jusqu'au bâtiment des projets, puis une allée vers les deux autres
  fill({ x: 4, y: 13, w: 17, h: 11 }, G.plaza)
  fill({ x: 27, y: 13, w: 17, h: 11 }, G.plaza)
  fill({ x: 10, y: 10, w: 28, h: 2 }, G.cobble)
  fill({ x: 22, y: 9, w: 4, h: 18 }, G.cobble)
  fill(SERVER_ROOM, G.concrete)

  // arrivée : Gabriel face au visiteur, Nox un peu à l'écart
  npc({ id: 'gabriel', name: 'Gabriel', row: 1, x: 24, y: 23, facing: 'down' })
  npc({ id: 'guide', name: 'Nox, informaticien de garde', row: 6, x: 20, y: 25, facing: 'right', wander: 1 })
  interact({ id: 'welcome', label: 'Panneau « Welcome to Data City »', x: 39, y: 25, look: { holo: 'welcome', w: 9, h: 2, color: 0x4fd1e8 }, action: { type: 'panel', panel: 'map' } })

  // à gauche du chemin : compétences et certifications
  interact({ id: 'skills', label: 'Écran : compétences', x: 18, y: 15, look: { holo: 'screen', w: 3, h: 2, color: 0x4fd1e8, title: 'COMPÉTENCES' }, action: { type: 'panel', panel: 'skills' } })
  interact({ id: 'certifications', label: 'Panneau : certifications', x: 18, y: 20, look: { holo: 'board', w: 3, h: 2, color: 0x9d7bff, title: 'CERTIFS' }, action: { type: 'panel', panel: 'certifications' } })
  npc({ id: 'researcher', name: 'Dr. Lina, chercheuse en Data Science', row: 2, x: 14, y: 17, facing: 'down', wander: 1 })
  npc({ id: 'archivist', name: 'Marthe, archiviste', row: 7, x: 7, y: 21, facing: 'right' })
  npc({ id: 'recruiter', name: 'Claire, recruteuse', row: 5, x: 13, y: 22, facing: 'left' })

  // à droite du chemin : missions, puis la salle des serveurs et son serveur racine
  interact({ id: 'journal', label: 'Panneau : journal des missions', x: 30, y: 15, look: { holo: 'board', w: 3, h: 2, color: 0xffa24c, title: 'MISSIONS' }, action: { type: 'panel', panel: 'journal' } })
  ;[32, 33, 34].forEach((x) => prop('server', x, SERVER_ROOM.y + 1))
  prop('server', 34, SERVER_ROOM.y + 4)
  interact({ id: 'secret-root', label: 'Serveur racine', x: 30, y: 21, look: { holo: 'screen', w: 2, h: 2, color: 0xff4fa3, title: 'ROOT' }, action: { type: 'secret', id: 'room', panel: 'secret' } })

  // au bout du chemin : boîte aux lettres devant le bâtiment des projets
  interact({ id: 'contact', label: 'Boîte aux lettres : Contact', x: 26, y: 10, look: { prop: 'mailbox' }, action: { type: 'panel', panel: 'contact' } })
  npc({ id: 'entrepreneur', name: 'Inès, entrepreneuse', row: 4, x: 28, y: 11, facing: 'left', wander: 1 })

  // distributeurs (décor) ; easter egg : habitant caché dans la ruelle entre deux bâtiments
  prop('vendGreen', 4, 25)
  prop('vendOrange', 5, 25)
  npc({ id: 'hidden', name: 'Byte, habitant discret', row: 8, x: 18, y: 1, facing: 'down' })

  // mobilier et éclairage
  lamps([[3, 8], [44, 8], [3, 26], [44, 26]], 'streetlight')
  lamps([[21, 14], [26, 14], [21, 19], [26, 19]])
  trees([[5, 3], [42, 3], [7, 8], [40, 8], [3, 15], [44, 15], [6, 13], [41, 13]])
  prop('bench', 14, 24)
  prop('bench', 37, 21)
  prop('pot', 20, 9)
  prop('pot', 27, 9)
  prop('bin', 17, 26)
  prop('hydrant', 34, 26)

  // couloirs vus de dehors : une passerelle couverte enjambe la ruelle entre le central et chaque voisin
  const buildingOf = (id: Area) => m.buildings.find((b) => b.label && DOORS_IN.find((d) => d.id === id)?.door.x === b.x + b.doors[0])!
  for (const [l, r] of [[buildingOf('jeux'), buildingOf('central')], [buildingOf('central'), buildingOf('asso')]])
    m.bridges.push({ x: l.x + l.w, y: Math.max(l.y, r.y) + 1, w: r.x - l.x - l.w, h: 2 })

  /* ===================== INTÉRIEURS ===================== */
  /** Retire un rectangle des murs et obstacles (découpe les rectangles qu'il chevauche). */
  const carve = (h: Rect) => {
    const cut = (list: Rect[]) =>
      list.flatMap((r) => {
        if (h.x >= r.x + r.w || h.x + h.w <= r.x || h.y >= r.y + r.h || h.y + h.h <= r.y) return [r]
        const y0 = Math.max(r.y, h.y)
        const y1 = Math.min(r.y + r.h, h.y + h.h)
        return [
          { x: r.x, y: r.y, w: r.w, h: h.y - r.y },
          { x: r.x, y: h.y + h.h, w: r.w, h: r.y + r.h - h.y - h.h },
          { x: r.x, y: y0, w: h.x - r.x, h: y1 - y0 },
          { x: h.x + h.w, y: y0, w: r.x + r.w - h.x - h.w, h: y1 - y0 },
        ].filter((p) => p.w > 0 && p.h > 0)
      })
    m.wallTops = cut(m.wallTops)
    m.solids = cut(m.solids)
  }

  /** Pièce vue de dessus : mur du fond en façade, murs latéraux et mur du bas percé d'une porte. */
  const room = (a: Rect, title: string, color: number) => {
    for (let row = 0; row < 2; row++)
      for (let x = a.x; x < a.x + a.w; x++) walls[a.y + row][x] = t(x === a.x ? 1 : x === a.x + a.w - 1 ? 3 : 2, 9 + row)
    m.solids.push({ x: a.x, y: a.y, w: a.w, h: 2 })
    const gap = gapOf(a)
    wallTop({ x: a.x, y: a.y + 2, w: 1, h: a.h - 2 })
    wallTop({ x: a.x + a.w - 1, y: a.y + 2, w: 1, h: a.h - 2 })
    wallTop({ x: a.x, y: gap.y, w: gap.x - a.x, h: 1 })
    wallTop({ x: gap.x + 2, y: gap.y, w: a.x + a.w - gap.x - 2, h: 1 })
    m.solids.push({ x: a.x, y: a.y + a.h, w: a.w, h: 1 })
    fill({ x: gap.x, y: gap.y, w: 2, h: 1 }, G.cobble)
    for (let x = a.x + 3; x < a.x + a.w - 2; x += 5) m.windows.push({ x, y: a.y, tile: WINDOWS.brick })
    if (title) m.labels.push({ text: title, x: a.x + a.w / 2, y: a.y + 0.9, color })
    const door = DOORS_IN.find((d) => d.gap.x === gap.x && d.gap.y === gap.y)!
    interact({ id: `exit-${door.id}`, label: 'Sortir : retour sur la place', x: gap.x, y: gap.y, look: { none: true, w: 2 }, action: { type: 'door', door: door.id, dir: 'out' } })
  }

  // bâtiment central : une grande salle, projets universitaires à gauche, projets data à droite
  const C = AREAS.central
  room(C, '', 0)
  fill({ x: C.x + 1, y: C.y + 2, w: 14, h: 10 }, G.sand)
  fill({ x: C.x + 15, y: C.y + 2, w: 14, h: 10 }, G.plaza)
  fill({ x: C.x + 1, y: C.y + 12, w: C.w - 2, h: 2 }, G.cobble)
  for (const [id, x0] of [['universitaire', C.x + 1], ['domaine', C.x + 15]] as const) {
    const w = wing(id)
    m.labels.push({ text: w.title.toUpperCase(), x: x0 + 7, y: C.y + 0.9, color: w.color })
    m.lights.push({ x: x0 + 7, y: C.y + 7, color: w.color, radius: 130, intensity: 0.9 })
    interact({ id: `board-${id}`, label: w.title, x: x0 + 7, y: C.y + 4, look: { holo: 'board', w: 3, h: 2, color: w.color, title: w.short }, action: { type: 'panel', panel: 'projects', arg: `wing:${id}` } })
    kiosks(id, x0 + 2, C.y + 8, 4, 3)
  }
  m.lights.push({ x: C.x + 15, y: C.y + 13, color: 0xffd7a0, radius: 120, intensity: 0.8 })
  prop('drawers', C.x + 1, C.y + 2)
  prop('drawers', C.x + 2, C.y + 2)
  prop('server', C.x + 27, C.y + 2)
  prop('server', C.x + 28, C.y + 2)
  prop('pot', C.x + 14, C.y + 2)
  prop('pot', C.x + 15, C.y + 2)
  npc({ id: 'dev', name: 'Sam, collègue développeur', row: 3, x: C.x + 10, y: C.y + 12, facing: 'down', wander: 1 })

  // bâtiment de gauche : jeux vidéo et création
  const J = AREAS.jeux
  const wj = wing('jeux')
  room(J, wj.title.toUpperCase(), wj.color)
  fill({ x: J.x + 1, y: J.y + 2, w: J.w - 2, h: J.h - 3 }, G.concrete)
  m.lights.push({ x: J.x + 9, y: J.y + 6, color: wj.color, radius: 130, intensity: 0.9 })
  interact({ id: 'board-jeux', label: wj.title, x: J.x + 9, y: J.y + 4, look: { holo: 'board', w: 3, h: 2, color: wj.color, title: wj.short }, action: { type: 'panel', panel: 'projects', arg: 'wing:jeux' } })
  kiosks('jeux', J.x + 3, J.y + 7, 4, 4)
  prop('vendGreen', J.x + 1, J.y + 3)
  prop('vendOrange', J.x + 2, J.y + 3)
  prop('terminal', J.x + 16, J.y + 3)
  prop('atm', J.x + 15, J.y + 3)

  // bâtiment de droite : projets associatifs
  const A = AREAS.asso
  const wa = wing('associatif')
  room(A, wa.title.toUpperCase(), wa.color)
  fill({ x: A.x + 1, y: A.y + 2, w: A.w - 2, h: A.h - 3 }, G.sand)
  m.lights.push({ x: A.x + 9, y: A.y + 6, color: wa.color, radius: 130, intensity: 0.9 })
  interact({ id: 'board-asso', label: wa.title, x: A.x + 9, y: A.y + 4, look: { holo: 'board', w: 3, h: 2, color: wa.color, title: wa.short }, action: { type: 'panel', panel: 'projects', arg: 'wing:associatif' } })
  kiosks('associatif', A.x + 3, A.y + 7, 4, 4)
  prop('crate', A.x + 1, A.y + 2)
  prop('boxes', A.x + 2, A.y + 2)
  prop('bench', A.x + 15, A.y + 9)
  prop('pot', A.x + 16, A.y + 2)

  // couloirs entre les trois salles, fermés en haut et en bas
  for (const c of CORRIDORS) {
    fill(c, G.cobble)
    wallTop({ x: c.x, y: c.y - 1, w: c.w, h: 1 })
    wallTop({ x: c.x, y: c.y + c.h, w: c.w, h: 1 })
    m.lights.push({ x: c.x + c.w / 2, y: c.y + 1, color: 0x9d7bff, radius: 70, intensity: 1 })
  }
  for (const o of OPENINGS) {
    carve(o.rect)
    fill(o.rect, G.cobble)
    // étiquette dans la salle, à côté de l'ouverture
    const right = o.rect.x === AREAS[o.area].x + AREAS[o.area].w - 1
    m.labels.push({ text: o.label, x: right ? o.rect.x - 3 : o.rect.x + 4, y: o.rect.y - 1.2, color: 0x9d7bff })
  }

  return m
}

/** Zone qui contient la tuile (x, y), ou null (routes). */
export function zoneAt(x: number, y: number): Zone | null {
  return ZONES.find((z) => x >= z.rect.x && x < z.rect.x + z.rect.w && y >= z.rect.y && y < z.rect.y + z.rect.h) ?? null
}

