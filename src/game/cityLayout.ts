/**
 * Plan de Data City : données pures, sans Phaser.
 * Utilisé par la scène (rendu, collisions, interactions) et par la mini-carte React.
 *
 * Unités : tuiles de 16 px. Feuille : public/assets/tiles/city.png (Kenney, 37 colonnes).
 */
import { featured, projects, wings } from '../data/projects'
import type { PanelId } from '../state/store'
import { hosts } from '../data/dialogues'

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
  dirt: t(4, 24),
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
  displayW?: number
  displayH?: number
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
  trafficLight: { ...tileProp(2, 13, 3, 6), displayW: TILE, displayH: 3 * TILE },
  /** Feu vu de face : tête orientée vers le bas (vers le joueur), mât au-dessus. */
  trafficLightDown: { ...tileProp(2, 13, 3, 6), displayW: TILE, displayH: 3 * TILE },
  trafficLightBack: { ...tileProp(1, 15, 1, 6), displayW: TILE, displayH: 5 * TILE },
  benchLong: { ...tileProp(17, 15), w: 2 * TILE },
  // bancs vus de profil : le dossier est du côté opposé au regard
  benchFaceLeft: tileProp(16, 14, 3, 40),
  benchFaceRight: tileProp(19, 14, 3, 40),
  // mêmes bancs étirés sur 4 cases de haut : autour de la fontaine du parc de gauche
  benchFaceLeftTall: { ...tileProp(16, 14, 3, 40), displayW: TILE, displayH: 4 * TILE },
  benchFaceRightTall: { ...tileProp(19, 14, 3, 40), displayW: TILE, displayH: 4 * TILE },
  kiosk: tileProp(24, 8),
  atm: tileProp(25, 8),
  terminal: tileProp(26, 8),
  server: tileProp(27, 8),
  vendOrange: tileProp(28, 7, 2, 10),
  vendGreen: tileProp(29, 7, 2, 10),
  binBrown: tileProp(16, 13, 1, 8), // poubelle marron (bois)
  barrel: tileProp(32, 3, 1, 8),
  hydrant: tileProp(15, 14, 1, 6),
  cone: tileProp(14, 18, 1, 6),
  crate: tileProp(13, 16),
  boxes: tileProp(14, 16),
  drawers: tileProp(12, 17),
  mailbox: tileProp(12, 15),
  mailboxFront: tileProp(12, 16), // même borne vue de face, fente visible : boîte aux lettres du contact
  tree: tileProp(33, 10, 2, 6),
  treeB: tileProp(31, 10, 2, 6),
  treeC: tileProp(35, 10, 2, 6),
  pot: tileProp(33, 12, 1, 8),
  dirtPatch: tileProp(4, 24), // tuile de terre posée hors grille (fosse d'arbre décalée)
  bush: tileProp(31, 13, 1, 8),
  bushB: tileProp(33, 13, 1, 8),
  bushCone: tileProp(34, 13, 1, 8),
  bushConeB: tileProp(36, 13, 1, 8),
  fence: tileProp(22, 14, 1, 8),
  statue: tileProp(35, 2, 2, 12),
  // statue sans son socle herbeux, et socle dans l'eau à mettre dessous (fontaine)
  statueTop: tileProp(35, 2, 1, 12),
  statueWomanTop: tileProp(36, 2, 1, 12),
  statueBaseWater: tileProp(29, 6, 1, 12),
  tires: tileProp(14, 14, 1, 8),
  stall: tileProp(34, 14, 2, 12),
  stallB: tileProp(35, 14, 2, 12),
  stallC: tileProp(36, 14, 2, 12),
  cart: tileProp(32, 14, 2, 12), // chariot ambulant
  mesh: tileProp(16, 17, 2, 8), // panneau de grillage de chantier
  meshV: tileProp(22, 20, 1, 16), // grillage de chantier vu de côté (barre verticale)
  fountain: { x: 26 * TILE, y: 4 * TILE, w: 48, h: 48, base: 44, displayW: 3 * TILE, displayH: 2 * TILE },
  // même fontaine étirée sur 4 cases de haut : parc de gauche
  fountainTall: { x: 26 * TILE, y: 4 * TILE, w: 48, h: 48, base: 44, displayW: 3 * TILE, displayH: 4 * TILE },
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
  jeux: { x: 56, y: 0, w: 18, h: 15 },
  central: { x: 78, y: 0, w: 30, h: 15 },
  asso: { x: 112, y: 0, w: 18, h: 15 },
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
  { id: 'jeux', name: 'Développement', door: { x: 13, y: 8 }, gap: gapOf(AREAS.jeux) },
  { id: 'central', name: 'Projets universitaires et data', door: { x: 23, y: 8 }, gap: gapOf(AREAS.central) },
  { id: 'asso', name: 'Projets associatifs', door: { x: 33, y: 8 }, gap: gapOf(AREAS.asso) },
]

/** Couloirs entre les intérieurs : Développement ↔ Projets ↔ Associatif, à mi-hauteur des salles. */
const hall = (l: Rect, r: Rect): Rect => ({ x: l.x + l.w, y: AREAS.jeux.y + 7, w: r.x - l.x - l.w, h: 2 })
const HALL_L = hall(AREAS.jeux, AREAS.central)
const HALL_R = hall(AREAS.central, AREAS.asso)
export const CORRIDORS: Rect[] = [HALL_L, HALL_R]
/** Ouvertures percées dans les murs latéraux des salles vers les couloirs. */
export const OPENINGS: { area: Exclude<Area, 'city'>; rect: Rect }[] = [
  { area: 'jeux', rect: { x: HALL_L.x - 1, y: HALL_L.y, w: 1, h: 2 } },
  { area: 'central', rect: { x: HALL_L.x + HALL_L.w, y: HALL_L.y, w: 1, h: 2 } },
  { area: 'central', rect: { x: HALL_R.x - 1, y: HALL_R.y, w: 1, h: 2 } },
  { area: 'asso', rect: { x: HALL_R.x + HALL_R.w, y: HALL_R.y, w: 1, h: 2 } },
]
/** Tout le bloc des intérieurs (salles et couloirs) : la caméra y suit le joueur. */
export const INTERIOR: Rect = { x: AREAS.jeux.x, y: 0, w: AREAS.asso.x + AREAS.asso.w - AREAS.jeux.x, h: AREAS.central.h }

/** Salle des serveurs à ciel ouvert, à droite du chemin. */
const SERVER_ROOM: Rect = { x: 26, y: 17, w: 7, h: 6 }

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
  { id: 'plaza', name: 'Entrée de la ville', sub: 'Accueil', spawn: { x: 24, y: 24 }, color: 0xffa24c },
  ...DOORS_IN.map((d) => ({
    id: d.id,
    name: d.name,
    sub: d.id === 'central' ? 'Bâtiment central' : d.id === 'jeux' ? 'Bâtiment de gauche' : 'Bâtiment de droite',
    spawn: { x: d.gap.x, y: d.gap.y - 2 },
    color: ZONES.find((z) => z.id === d.id)!.color,
  })),
  { id: 'skills', name: 'Compétences, certifications, diplômes', sub: 'À gauche du chemin', spawn: { x: 21, y: 17 }, color: 0x4fd1e8 },
  { id: 'missions', name: 'Centres d’intérêt, salle des serveurs', sub: 'À droite du chemin', spawn: { x: 26, y: 15 }, color: 0xffa24c },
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
  singleDoor?: boolean // porte d'un seul battant (1 case) au lieu de 2
  label?: string
  color?: number
  antenna?: boolean
}
export type PlacedProp = { kind: PropKind; x: number; y: number; flip?: boolean; rotation?: number; solid?: boolean; depth?: number }
export type PlacedSign = { kind: SignKind; x: number; y: number }
export type HoloKind = 'board' | 'screen' | 'map'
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
  look: { prop: PropKind; glow?: number } | { holo: HoloKind; w: number; h: number; color: number; title?: string } | { none: true; w: number }
  action: Action
}
export type Facing = 'down' | 'left' | 'right' | 'up'
export type Npc = { id: string; name: string; row: number; x: number; y: number; facing: Facing; wander?: number; wanderY?: number /* rayon vertical, = wander par défaut */; follow?: string /* id du PNJ qu'il accompagne */; side?: -1 | 1 /* côté du compagnon, 1 (droite) par défaut */ }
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
  const parks: Array<Rect & { tile: number }> = [
    { x: 5, y: 14, w: 9, h: 10, tile: G.grass },
    { x: 34, y: 14, w: 9, h: 10, tile: G.grass },
  ]
  const building = (b: Building) => {
    m.buildings.push(b)
    const [l, mid, r] = WALLS[b.wall]
    for (let row = 0; row < 2; row++) {
      const y = b.y + b.h - 2 + row
      for (let x = b.x; x < b.x + b.w; x++) walls[y][x] = t(x === b.x ? l : x === b.x + b.w - 1 ? r : mid, 9 + row)
    }
    const [dc, dr] = DOORS[b.wall]
    for (const d of b.doors) {
      for (const dx of b.singleDoor ? [0] : [0, 1]) {
        overlay[b.y + b.h - 2][b.x + d + dx] = t(dc, dr)
        overlay[b.y + b.h - 1][b.x + d + dx] = t(dc, dr + 1)
      }
    }
    for (let x = b.x + 1; x < b.x + b.w - 1; x += 2) {
      if (b.doors.some((d) => x >= b.x + d - 1 && x <= b.x + d + 2)) continue
      m.windows.push({ x, y: b.y + b.h - 2, tile: WINDOWS[b.wall] })
    }
    if (b.label) m.labels.push({ text: b.label, x: b.x + b.w / 2, y: b.y + b.h - 2.5, color: b.color ?? 0x4fd1e8 })
  }
  const prop = (kind: PropKind, x: number, y: number, extra: Partial<PlacedProp> = {}) => m.props.push({ kind, x, y, solid: true, ...extra })
  const parkFences = (park: Rect) => {
    const openingX = park.x + Math.floor(park.w / 2)
    const openingY = park.y + Math.floor((park.h - 2) / 2)
    for (let x = park.x; x < park.x + park.w; x++) {
      if (x === openingX) continue
      prop('fence', x, park.y)
      prop('fence', x, park.y + park.h - 1)
    }
    for (let y = park.y + 1; y < park.y + park.h - 1; y++) {
      if (y === openingY || y === openingY + 1) continue
      prop('fence', park.x, y, { rotation: Math.PI * 1.5 })
      prop('fence', park.x + park.w - 1, y, { rotation: Math.PI / 2 })
    }
  }
  const sign = (kind: SignKind, x: number, y: number) => {
    m.signs.push({ kind, x, y })
    const w = SIGNS[kind].w / TILE
    const h = SIGNS[kind].h / TILE
    m.windows = m.windows.filter((wd) => !(wd.y >= y && wd.y < y + h && wd.x >= x && wd.x < x + w))
  }
  const interact = (i: Interactable) => m.interactables.push(i)
  const npc = (n: Npc) => m.npcs.push(n)
  const lamps = (pts: [number, number][], kind: PropKind = 'lamp', flip = false) => pts.forEach(([x, y]) => prop(kind, x, y, { flip }))
  const wallTop = (r: Rect) => {
    m.wallTops.push(r)
    m.solids.push(r)
  }
  /** Kiosques des projets en anneau autour d'un panneau. */
  const RING: [number, number][] = [[-5, 0], [5, 0], [-4, 4], [4, 4], [-4, -4], [4, -4]]
  /** Borne d'un projet ; les projets mis en avant brillent à la couleur de la salle Développement. */
  const kiosk = (area: keyof typeof featured, id: string, x: number, y: number) => {
    const p = projects.find((q) => q.id === id)!
    const glow = featured[area].includes(id) ? ZONES.find((z) => z.id === 'jeux')!.color : undefined // même couleur partout : celle de la salle Développement
    interact({ id: `project-${p.id}`, label: `Projet : ${p.title}`, x, y, look: { prop: 'kiosk', glow }, action: { type: 'panel', panel: 'projects', arg: p.id } })
  }
  /** order : identifiants des projets, dans l'ordre des places de RING. */
  const kiosks = (area: 'jeux' | 'asso', order: string[], cx: number, cy: number) =>
    order.slice(0, RING.length).forEach((id, k) => kiosk(area, id, cx + RING[k][0], cy + RING[k][1]))
  const centralProjectPositions: Record<string, [number, number]> = {
    'cas23-fraudes-cac40': [0, 4],
    'uk-after-brexit': [-12, -4],
    'ia-vie-quotidienne-travail': [6, 4],
    sportshield: [6, -4],
    'projet-ratp': [12, -4],
    'pib-bien-etre': [-6, 4],
    'evaluation-performance': [12, 0],
    'parcoursup-fabric': [-12, 4],
    'crypto-fabric': [-12, 0],
    'demographie-francaise': [-6, -4],
    powerbi: [0, -4],
    'meteo-fabric': [12, 4],
  }
  const centralKiosks = (cx: number, cy: number) =>
    projects
      .filter((p) => p.wing === 'universitaire' || p.wing === 'domaine')
      .filter((p) => p.id in centralProjectPositions)
      .forEach((p) => kiosk('central', p.id, cx + centralProjectPositions[p.id][0], cy + centralProjectPositions[p.id][1]))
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
    ground[14][i] = G.zebraV
    ground[14][MAP_W - 3 + i] = G.zebraV
    ground[MAP_H - 3 + i][MAP_W / 2] = G.zebraH
  }

  // les trois bâtiments, resserrés pour tenir ensemble à l'écran ; le central est en retrait
  building({ x: 10, y: 0, w: 8, h: 9, roof: 'red', wall: 'brick', doors: [3], label: 'DÉVELOPPEMENT', color: 0xff4fa3 })
  building({ x: 19, y: 0, w: 10, h: 9, roof: 'beige', wall: 'sand', doors: [4], label: 'PROJETS UNIVERSITAIRES', color: 0x9d7bff })
  building({ x: 30, y: 0, w: 8, h: 9, roof: 'light', wall: 'glass', doors: [3], label: 'ASSOCIATIF', color: 0x46e0b0 })
  sign('orange', 20, 7)
  sign('textTeal', 26, 7)
  // vigiles plantés devant les portes latérales (axe de la porte = door.x + 1) ; CityScene les décale
  // sur le côté une fois la salle des projets visitée
  npc({ id: 'guard-jeux', name: 'Maksym, vigile du Développement', row: 16, x: 13.5, y: 9, facing: 'down' })
  npc({ id: 'guard-asso', name: 'Milhane, vigile de l’Associatif', row: 15, x: 33.5, y: 9, facing: 'right' })
  for (const d of DOORS_IN)
    interact({ id: `door-${d.id}`, label: `Entrer : ${d.name}`, x: d.door.x, y: d.door.y, look: { none: true, w: 2 }, action: { type: 'door', door: d.id, dir: 'in' } })

  // trois sols : trottoir (2 cases le long des routes, avec les arbres), place (dalles), chemin (pavés)
  fill({ x: 5, y: 0, w: MAP_W - 10, h: MAP_H - 5 }, G.plaza)
  fill({ x: 22, y: 10, w: 4, h: MAP_H - 15 }, G.cobble) // de l'arrivée au bâtiment des projets ; le trottoir reste continu
  fill({ x: 5, y: 10, w: MAP_W - 10, h: 2 }, G.cobble) // allée devant les trois façades, d'un trottoir à l'autre
  parks.forEach((park) => {
    // herbe à l'intérieur et sous toute la rangée du bas ; ailleurs sous les barrières, dalles de la place
    fill({ x: park.x + 1, y: park.y + 1, w: park.w - 2, h: park.h - 1 }, park.tile)
    fill({ x: park.x, y: park.y + park.h - 1, w: park.w, h: 1 }, park.tile)
  })

  // à gauche du chemin : compétences et certifications
  interact({ id: 'skills', label: 'Écran : compétences', x: 18, y: 20, look: { holo: 'screen', w: 3, h: 2, color: 0x4fd1e8, title: 'COMPÉTENCES' }, action: { type: 'panel', panel: 'skills' } })
  interact({ id: 'certifications', label: 'Panneau : CERTIFICATIONS ET DIPLÔMES', x: 18, y: 15, look: { holo: 'board', w: 3, h: 2, color: 0x9d7bff, title: 'CERTIFICATIONS' }, action: { type: 'panel', panel: 'certifications' } })
  // milieu du chemin central : Ambre parle d'elle-même la première fois qu'on s'approche
  npc({ id: 'recruiter', name: 'Ambre, recruteuse', row: 10, x: 23.5, y: 17, facing: 'down' })

  // à droite du chemin : centres d'intérêt, puis la salle des serveurs et son serveur racine
  interact({ id: 'interests', label: 'Panneau : centres d’intérêt', x: 30, y: 15, look: { holo: 'board', w: 3, h: 2, color: 0xffa24c, title: 'LOISIRS' }, action: { type: 'panel', panel: 'interests' } })
  interact({ id: 'secret-root', label: 'Serveur racine', x: 30, y: 21, look: { holo: 'screen', w: 3, h: 2, color: 0xff4fa3, title: 'PERSONNAGE' }, action: { type: 'secret', id: 'character', panel: 'secret' } })

  // au bout du chemin, de part et d'autre de la porte du bâtiment des projets (axe x = 24) : borne du CV et boîte aux lettres
  interact({ id: 'resume', label: 'Borne : CV', x: 21, y: 10, look: { prop: 'mailbox' }, action: { type: 'panel', panel: 'resume' } })
  interact({ id: 'contact',label: 'Boîte aux lettres : Contact', x: 26, y: 10, look: { prop: 'mailboxFront' }, action: { type: 'panel', panel: 'contact' } })

  // parc de droite : Alysée promène son chien dans l'allée du haut, le chien trottine à sa droite
  npc({ id: 'hidden', name: 'Alysée, habitante discrète', row: 19, x: 37, y: 16, facing: 'down', wander: 2, wanderY: 0 })
  npc({ id: 'alysee-dog', name: 'Ruby, chienne d’Alysée', row: 30, x: 38, y: 16, facing: 'down', follow: 'hidden' })
  // Maryam se balade seule dans le parc (herbe x 35-41, y 15-23)
  npc({ id: 'walker-maryam', name: 'Maryam, promeneuse', row: 29, x: 38, y: 19, facing: 'down', wander: 3, wanderY: 3 })

  // parc de gauche : trois amis discutent en haut, à droite de l'entrée (laissée libre)
  npc({ id: 'park-baptiste', name: 'Baptiste, au parc', row: 23, x: 11, y: 15, facing: 'down' })
  npc({ id: 'park-lily', name: 'Lily, au parc', row: 22, x: 10, y: 16, facing: 'right' })
  npc({ id: 'park-bradley', name: 'Bradley, au parc', row: 24, x: 12, y: 16, facing: 'left' })
  // Yasser discute avec Milhane, à sa droite : une fois les vigiles décalés de deux cases, ils restent côte à côte
  npc({ id: 'walker-yasser', name: 'Yasser, promeneur', row: 14, x: 36.5, y: 9, facing: 'left' })
  npc({ id: 'walker-mariam', name: 'Mariame, promeneuse', row: 28, x: 38, y: 12, facing: 'down', wander: 3 })

  // mobilier et éclairage
  lamps([[3, 8], [3, 26]], 'lamp')
  lamps([[44, 8], [44, 26]], 'lamp', true)
  lamps([[21, 14], [21, 19]], 'streetlight')
  lamps([[26, 14], [26, 19]], 'streetlight', true)
  prop('trafficLightDown', 3, 16)
  prop('trafficLightBack', 44, 12)
  prop('trafficLight', 26, 26)
  parks.forEach(parkFences)
  // poubelles sur les pavés autour des parcs, à droite des entrées du haut et du bas
  parks.forEach((park) => {
    const x = park.x + Math.floor(park.w / 2) + 1
    prop('binBrown', x, park.y - 1)
    prop('binBrown', x, park.y + park.h)
  })
  parks.forEach((park, i) => {
    const fountain = PROPS.fountain
    const displayW = fountain.displayW ?? fountain.w
    const displayH = fountain.displayH ?? fountain.h
    const fx = park.x + park.w / 2 - displayW / (2 * TILE)
    const fy = park.y + park.h / 2 + displayH / (2 * TILE) - 1
    // les deux parcs sont identiques : fontaine agrandie d'une case vers le haut et d'une vers le bas, statue au centre du bassin
    // (dessinée devant la fontaine), un banc de chaque côté tourné vers elle
    prop('fountainTall', fx, fy + 1)
    prop('statueBaseWater', fx + 1, fy - 0.5, { solid: false, depth: (fy + 2) * TILE + 1 })
    // statue d'homme à gauche, de femme à droite
    prop(i === 0 ? 'statueTop' : 'statueWomanTop', fx + 1, fy - 1.5, { solid: false, depth: (fy + 2) * TILE + 1 })
    prop('benchFaceRightTall', fx - 1, fy + 0.5)
    prop('benchFaceLeftTall', fx + displayW / TILE, fy + 0.5)
    // buissons dans les coins et de part et d'autre de l'entrée du bas ; les allées vers les entrées restent libres
    const x0 = park.x + 1
    const x1 = park.x + park.w - 2
    const yTop = park.y + 1
    const yBot = park.y + park.h - 2
    prop('bushCone', x0, yTop)
    prop('bushConeB', x1, yTop)
    prop('bushCone', x0, yBot)
    prop('bushConeB', x1, yBot)
    prop('bush', fx, yBot)
    prop('bushB', fx + displayW / TILE - 1, yBot)
  })
  prop('pot', 20, 9)
  prop('pot', 27, 9)
  prop('pot', 11, 9)
  prop('pot', 16, 9)
  prop('pot', 31, 9)
  prop('pot', 36, 9)
  prop('binBrown', 17, 26)
  // bouches à incendie : deux le long de chaque route (gauche, droite, bas), une case en retrait du trottoir ;
  // sur les côtés, entre deux arbres d'alignement
  ;[[4, 7], [4, 22], [43, 7], [43, 22], [13, 25], [34, 25]].forEach(([x, y]) => prop('hydrant', x, y))
  // arbres d'alignement tous les 5 pas, une case de trottoir entre eux et la route, sur une fosse de terre ;
  // le chemin d'arrivée (x 22-25) reste libre, d'où un écart plus grand au milieu de la rangée du bas
  const trees: [number, number][] = [
    ...[5, 10, 15, 20].flatMap((y): [number, number][] => [[4, y], [MAP_W - 5, y]]),
    ...[4, 9, 14, 19].flatMap((x): [number, number][] => [[x, MAP_H - 5.5], [MAP_W - 1 - x, MAP_H - 5.5]]), // rangée du bas remontée d'une demi-case
  ]
  // à gauche du bâtiment Développement : vendeurs ambulants, chacun à côté de son stand
  prop('stall', 5, 3)
  npc({ id: 'vendor-coffee', name: 'Nestor, vendeur de café', row: 17, x: 6, y: 3, facing: 'down' })
  npc({ id: 'client-elodie', name: 'Elodie, cliente de Nestor', row: 27, x: 6, y: 4.3, facing: 'up' })
  prop('stallB', 8, 3)
  npc({ id: 'vendor-crepes', name: 'Iban, marchand de crêpes', row: 18, x: 9, y: 3, facing: 'down' })
  prop('cart', 7, 7)
  npc({ id: 'vendor-roast', name: 'Ethan, rôtisseur', row: 26, x: 8, y: 7, facing: 'left' })
  npc({ id: 'client-samuel', name: 'Samuel, client d’Ethan', row: 25, x: 6, y: 7, facing: 'right' })

  // à droite du bâtiment Associatif : chantier (x 38-40, y 0-4) adossé au mur et au bord de la carte, où l'on dépave ;
  // fermé en bas par la cabine d'essayage, à droite par un grillage
  // D = dalles retirées (terre), . = dalles encore en place
  ;['D.', 'DD', 'DD', '.D'].forEach((row, dy) => [...row].forEach((c, dx) => c === 'D' && (ground[dy][38 + dx] = G.dirt)))
  for (let y = 0; y <= 4; y++) prop('meshV', 40, y)
  m.solids.push({ x: 40, y: 0, w: 1, h: 5 })
  prop('tires', 39, 0)
  prop('cone', 38, 1)
  prop('crate', 38, 3)
  prop('barrel', 39, 3)
  // sous le chantier, collée à l'Associatif : la cabine d'essayage, petit bâtiment (x 38-40, y 5-8) où l'on modifie
  // son personnage ; sa porte unique ouvre le panneau, il n'y a pas d'intérieur
  building({ x: 38, y: 5, w: 3, h: 4, roof: 'gray', wall: 'stone', doors: [1], singleDoor: true, label: 'CABINE', color: 0xffa24c })
  interact({ id: 'wardrobe', label: 'Entrer : cabine d’essayage', x: 39, y: 8, look: { none: true, w: 1 }, action: { type: 'panel', panel: 'wardrobe' } })

  trees.forEach(([x, y], i) => {
    // fosse décalée d'une demi-case vers le bas : hors grille, donc dessinée comme accessoire juste au-dessus du sol
    prop('dirtPatch', x, y + 0.5, { solid: false, depth: 1 })
    prop((i >> 1) % 2 ? 'treeB' : 'tree', x, y) // alterne d'une paire symétrique à l'autre
  })

  // couloirs vus de dehors : une passerelle couverte enjambe la ruelle entre le central et chaque voisin
  const buildingOf = (id: Area) => m.buildings.find((b) => b.label && DOORS_IN.find((d) => d.id === id)?.door.x === b.x + b.doors[0])!
  const bridgeH = 2
  for (const [l, r] of [[buildingOf('jeux'), buildingOf('central')], [buildingOf('central'), buildingOf('asso')]])
    m.bridges.push({
      x: l.x + l.w,
      y: (l.y + l.h / 2 + r.y + r.h / 2) / 2 - bridgeH / 2,
      w: r.x - l.x - l.w,
      h: bridgeH,
    })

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
  const room = (a: Rect) => {
    for (let row = 0; row < 2; row++)
      for (let x = a.x; x < a.x + a.w; x++) walls[a.y + row][x] = t(x === a.x ? 1 : x === a.x + a.w - 1 ? 3 : 2, 9 + row)
    m.solids.push({ x: a.x, y: a.y, w: a.w, h: 2 })
    const gap = gapOf(a)
    wallTop({ x: a.x, y: a.y, w: a.w, h: 2 })
    wallTop({ x: a.x, y: a.y + 2, w: 1, h: a.h - 2 })
    wallTop({ x: a.x + a.w - 1, y: a.y + 2, w: 1, h: a.h - 2 })
    wallTop({ x: a.x, y: gap.y, w: gap.x - a.x, h: 1 })
    wallTop({ x: gap.x + 2, y: gap.y, w: a.x + a.w - gap.x - 2, h: 1 })
    m.solids.push({ x: a.x, y: a.y + a.h, w: a.w, h: 1 })
    fill({ x: gap.x, y: gap.y, w: 2, h: 1 }, G.sand)
    const door = DOORS_IN.find((d) => d.gap.x === gap.x && d.gap.y === gap.y)!
    interact({ id: `exit-${door.id}`, label: 'Sortir : retour sur la place', x: gap.x, y: gap.y, look: { none: true, w: 2 }, action: { type: 'door', door: door.id, dir: 'out' } })
  }

  // bâtiment central : une seule salle et un panneau central pour tous les projets data et universitaires
  const C = AREAS.central
  room(C)
  fill({ x: C.x + 1, y: C.y + 2, w: C.w - 2, h: 12 }, G.sand)
  const centralX = C.x + Math.floor(C.w / 2)
  const centralY = C.y + 7
  const centralBoardY = centralY + 1
  interact({
    id: 'board-central-projects',
    label: 'Projets data et universitaires',
    x: centralX,
    y: centralBoardY,
    look: { holo: 'board', w: 5, h: 2, color: 0x9d7bff, title: 'PROJETS UNIV' },
    action: { type: 'panel', panel: 'projects', arg: 'central' },
  })
  centralKiosks(centralX, centralY) // pas de lumière de salle : elle doublait le halo de la borne placée dessous

  // bâtiment de gauche : jeux vidéo et création
  const J = AREAS.jeux
  const wj = wing('jeux')
  room(J)
  fill({ x: J.x + 1, y: J.y + 2, w: J.w - 2, h: J.h - 3 }, G.sand)
  const jeuxX = J.x + 9
  const jeuxY = J.y + 7
  interact({ id: 'board-jeux', label: wj.title, x: jeuxX, y: jeuxY + 1, look: { holo: 'board', w: 5, h: 2, color: wj.color, title: wj.short }, action: { type: 'panel', panel: 'projects', arg: 'wing:jeux' } })
  // places de RING : [-5,0] [5,0] [-4,4] [4,4] [-4,-4] [4,-4]
  kiosks('jeux', ['bots-python', 'unity', 'bridgeevent', 'data-city', 'calculatrice-polynomes', 'the-art-of-data'], jeuxX, jeuxY)

  // bâtiment de droite : projets associatifs
  const A = AREAS.asso
  const wa = wing('associatif')
  room(A)
  fill({ x: A.x + 1, y: A.y + 2, w: A.w - 2, h: A.h - 3 }, G.sand)
  const assoX = A.x + 9
  const assoY = A.y + 7
  interact({ id: 'board-asso', label: wa.title, x: assoX, y: assoY + 1, look: { holo: 'board', w: 5, h: 2, color: wa.color, title: wa.short }, action: { type: 'panel', panel: 'projects', arg: 'wing:associatif' } })
  // solidarité internationale et ferme-refuge à la place de No Finish Line et de la Roya
  kiosks('asso', ['rassemblement-regional-scouts', 'habitants-roya', 'ferme-refuge', 'solidarite-internationale', 'no-finish-line', 'camp-scout'], assoX, assoY)

  // couloirs entre les trois salles, fermés en haut et en bas
  for (const c of CORRIDORS) {
    fill(c, G.sand)
    wallTop({ x: c.x, y: c.y - 1, w: c.w, h: 1 })
    wallTop({ x: c.x, y: c.y + c.h, w: c.w, h: 1 })
    m.lights.push({ x: c.x + c.w / 2, y: c.y + 1, color: 0x9d7bff, radius: 70, intensity: 1 })
  }
  for (const o of OPENINGS) {
    carve(o.rect)
    fill(o.rect, G.sand)
  }

  // hôtes : un à droite de chaque porte, un sous chaque ouverture de couloir (hors du passage)
  // dans chaque salle, les hôtes prennent les places dans l'ordre : porte, puis couloirs de gauche à droite
  for (const area of ['jeux', 'central', 'asso'] as const) {
    const g = gapOf(AREAS[area])
    const spots: { x: number; y: number; facing: Facing }[] = [{ x: g.x + 3, y: g.y - 2, facing: 'left' }]
    for (const o of OPENINGS.filter((q) => q.area === area)) {
      const left = o.rect.x === AREAS[area].x
      spots.push({ x: o.rect.x + (left ? 1 : -1), y: o.rect.y + o.rect.h, facing: left ? 'left' : 'right' })
    }
    const mine = hosts.filter((h) => h.area === area)
    if (mine.length !== spots.length) throw new Error(`hôtes de ${area} : ${mine.length} pour ${spots.length} entrées`)
    mine.forEach((h, i) => npc({ id: h.id, name: h.name, row: h.row, ...spots[i] }))
  }

  return m
}

/** Zone qui contient la tuile (x, y), ou null (routes). */
export function zoneAt(x: number, y: number): Zone | null {
  return ZONES.find((z) => x >= z.rect.x && x < z.rect.x + z.rect.w && y >= z.rect.y && y < z.rect.y + z.rect.h) ?? null
}

