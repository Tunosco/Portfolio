/**
 * Personnage du joueur, composé dans le navigateur à partir de gabarits 16x16 (mêmes codes que
 * tools/extra_characters.py) : corps, coupe de cheveux, barbe, puis couleurs choisies.
 * Sortie : une bande de 12 frames (bas 0-2, gauche 3-5, droite 6-8, haut 9-11), comme characters.png.
 */
type RGB = [number, number, number]
type Grid = string[]

export const SKINS: { id: string; name: string; S: RGB; s: RGB; E: RGB; M: RGB }[] = [
  { id: 'claire', name: 'Claire', S: [229, 196, 157], s: [170, 143, 111], E: [114, 88, 57], M: [196, 110, 110] },
  { id: 'mate', name: 'Mate', S: [214, 172, 130], s: [163, 128, 92], E: [96, 70, 44], M: [176, 100, 90] },
  { id: 'basanee', name: 'Basanée', S: [198, 152, 104], s: [146, 106, 68], E: [70, 46, 28], M: [160, 90, 80] },
  { id: 'foncee', name: 'Foncée', S: [166, 116, 74], s: [118, 80, 48], E: [50, 32, 20], M: [130, 70, 60] },
  { id: 'noire', name: 'Noire', S: [116, 76, 46], s: [82, 52, 30], E: [30, 20, 14], M: [100, 56, 46] },
]
export const HAIR_COLORS: { id: string; name: string; H: RGB; h: RGB }[] = [
  { id: 'chatains', name: 'Châtains', H: [161, 125, 82], h: [114, 88, 57] },
  { id: 'bruns', name: 'Bruns', H: [104, 66, 38], h: [70, 44, 24] },
  { id: 'noirs', name: 'Noirs', H: [44, 38, 42], h: [22, 19, 22] },
  { id: 'blonds', name: 'Blonds', H: [226, 212, 168], h: [191, 177, 131] },
  { id: 'auburn', name: 'Auburn', H: [168, 82, 44], h: [118, 54, 28] },
  { id: 'gris', name: 'Gris', H: [170, 170, 176], h: [120, 120, 128] },
]
export const CLOTH_COLORS: { id: string; name: string; c: RGB }[] = [
  { id: 'gris', name: 'Gris', c: [100, 100, 100] },
  { id: 'anthracite', name: 'Anthracite', c: [64, 64, 70] },
  { id: 'marine', name: 'Bleu marine', c: [40, 70, 130] },
  { id: 'ciel', name: 'Bleu ciel', c: [92, 150, 210] },
  { id: 'vin', name: 'Rouge vin', c: [120, 30, 45] },
  { id: 'rouge', name: 'Rouge', c: [196, 60, 60] },
  { id: 'vert', name: 'Vert sapin', c: [50, 110, 70] },
  { id: 'orange', name: 'Orange', c: [200, 100, 40] },
  { id: 'violet', name: 'Violet', c: [130, 90, 180] },
  { id: 'blanc', name: 'Blanc', c: [225, 225, 220] },
]

// corps sans cheveux. S/s peau, E yeux, M bouche, T/t épaules, U devant du haut, b ceinture,
// P/p pantalon, K jupe, k chaussures
const BODY: Grid = [
  '................',
  '................',
  '.....ssssss.....',
  '....sSSSSSSs....',
  '....sSSSSSSs....',
  '....sSESSESs....',
  '.tttsSSMMSSsttt.',
  'tTTTTSSSSSSTTTTt',
  'tTTTUUUUUUUUTTTt',
  'tTTTUUUUUUUUTTTt',
  'sSSUUUUUUUUUUSSs',
  'sSSbbbbbbbbbbSSs',
  'sSStUUUUUUUUtSSs',
  'sSSpPPPPPPPPpSSs',
  '.sspPPppppPPpss.',
  '...pPPp..pPPp...',
]
const SKIRT: Grid = ['sSSKKKKKKKKKKSSs', '.ssKKKKKKKKKKss.', '...kSSk..kSSk...'] // remplace les lignes 13-15
const LONG: Grid = [
  '................',
  '.....hhhhhh.....',
  '....hHHHHHHh....',
  '....hH....Hh....',
  '...hH......Hh...',
  '...hH......Hh...',
  '...HH......HH...',
  '...HH......HH...',
  '...HH......HH...',
  '...Hh......Hh...',
]
const SHORT: Grid = ['................', '................', '.....hhhhhh.....', '....hHHHHHHh....', '....h......h....']
/** Calques de cheveux posés sur le corps ('.' = transparent). */
export const HAIR_STYLES: { id: string; name: string; grid: Grid }[] = [
  { id: 'courts', name: 'Courts', grid: SHORT },
  { id: 'longs', name: 'Longs', grid: LONG },
  { id: 'carre', name: 'Carré', grid: LONG.slice(0, 7) },
  { id: 'queue', name: 'Queue de cheval', grid: [...SHORT.slice(0, 4), '....h......hh...', '............H...', '............H...'] },
  { id: 'rase', name: 'Rasés', grid: [] },
]
// favoris, joues et menton de la couleur des cheveux (recouvre la bouche)
const BEARD: Grid = ['', '', '', '', '', '....h......h....', '....hHHHHHHh....', '.....HH..HH.....']
export const BOTTOMS = [
  { id: 'pantalon', name: 'Pantalon' },
  { id: 'jupe', name: 'Jupe' },
]

export type Avatar = { skin: string; hair: string; hairColor: string; beard: boolean; top: string; bottom: string; bottomColor: string }
/** Proche du personnage d'origine (ligne 0 de characters.png). */
export const DEFAULT_AVATAR: Avatar = { skin: 'claire', hair: 'courts', hairColor: 'chatains', beard: false, top: 'gris', bottom: 'pantalon', bottomColor: 'anthracite' }

/** Valeurs venues du stockage local : chaque champ inconnu reprend sa valeur par défaut. */
export function sanitizeAvatar(raw: unknown): Avatar {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const pick = (key: keyof Avatar, list: { id: string }[]) => (list.some((o) => o.id === r[key]) ? (r[key] as string) : (DEFAULT_AVATAR[key] as string))
  return {
    skin: pick('skin', SKINS),
    hair: pick('hair', HAIR_STYLES),
    hairColor: pick('hairColor', HAIR_COLORS),
    beard: typeof r.beard === 'boolean' ? r.beard : DEFAULT_AVATAR.beard,
    top: pick('top', CLOTH_COLORS),
    bottom: pick('bottom', BOTTOMS),
    bottomColor: pick('bottomColor', CLOTH_COLORS),
  }
}

const overlay = (base: Grid, layer: Grid): Grid => base.map((row, y) => [...row].map((c, x) => (layer[y]?.[x] && layer[y][x] !== '.' ? layer[y][x] : c)).join(''))

/** Déplace le rectangle [x0,x1[ x [y0,y1[ de (dx, dy) en libérant la zone d'origine (shift_rect en Python). */
function shiftRect(g: Grid, y0: number, y1: number, x0: number, x1: number, dx: number, dy: number): Grid {
  const out = g.map((r) => [...r])
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) out[y][x] = '.'
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const c = g[y][x]
      if (c !== '.' && out[y + dy]?.[x + dx] !== undefined) out[y + dy][x + dx] = c
    }
  return out.map((r) => r.join(''))
}
const liftLeg = (g: Grid, left: boolean) => shiftRect(g, 13, 16, left ? 0 : 8, left ? 8 : 16, 0, -1)
const sideView = (g: Grid) => shiftRect(g, 0, 8, 0, 16, 1, 0)
const flip = (g: Grid) => g.map((r) => [...r].reverse().join(''))
/** Vue de dos : la tête devient une masse de cheveux (D = nuque), ou de peau plus sombre (B, Q = nuque) si rasé. */
function backView(g: Grid): Grid {
  const out = g.map((r) => [...r])
  const head: [number, number][] = []
  for (let y = 0; y < 7; y++) for (let x = 4; x < 12; x++) if (g[y][x] !== '.') head.push([x, y])
  const hairy = head.some(([x, y]) => y < 5 && (g[y][x] === 'H' || g[y][x] === 'h')) // au-dessus des yeux : une barbe seule ne compte pas
  const last = Math.max(...head.map(([, y]) => y))
  for (const [x, y] of head) out[y][x] = y === last ? (hairy ? 'D' : 'Q') : hairy ? 'H' : 'B'
  return out.map((r) => r.join(''))
}

export function avatarFrames(a: Avatar): Grid[] {
  let base = overlay(BODY, HAIR_STYLES.find((h) => h.id === a.hair)!.grid)
  if (a.beard) base = overlay(base, BEARD)
  if (a.bottom === 'jupe') base = [...base.slice(0, 13), ...SKIRT]
  const down = [base, liftLeg(base, true), liftLeg(base, false)]
  const rb = sideView(base)
  const right = [rb, liftLeg(rb, true), liftLeg(rb, false)]
  const ub = backView(base)
  return [...down, ...right.map(flip), ...right, ub, liftLeg(ub, false), liftLeg(ub, true)]
}

const shade = (c: RGB, f: number): RGB => [Math.floor(c[0] * f), Math.floor(c[1] * f), Math.floor(c[2] * f)]

function palette(a: Avatar): Record<string, RGB> {
  const skin = SKINS.find((s) => s.id === a.skin)!
  const hair = HAIR_COLORS.find((h) => h.id === a.hairColor)!
  const top = CLOTH_COLORS.find((c) => c.id === a.top)!.c
  const bottom = CLOTH_COLORS.find((c) => c.id === a.bottomColor)!.c
  return {
    S: skin.S, s: skin.s, E: skin.E, M: skin.M, B: shade(skin.S, 0.8), Q: shade(skin.S, 0.6),
    H: hair.H, h: hair.h, D: shade(hair.H, 0.75),
    U: top, T: shade(top, 0.8), t: shade(top, 0.6),
    P: bottom, p: shade(bottom, 0.8), K: bottom,
    b: [176, 128, 82], k: [64, 64, 64],
  }
}

/** Dessine les 12 frames côte à côte (ou la seule frame `only`) à partir de (0, 0), 16 px chacune. */
export function paintAvatar(ctx: CanvasRenderingContext2D, a: Avatar, only?: number) {
  const pal = palette(a)
  const frames = avatarFrames(a)
  const list = only === undefined ? frames.map((_, i) => i) : [only]
  const w = list.length * 16
  const img = ctx.createImageData(w, 16)
  list.forEach((f, i) =>
    frames[f].forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c !== '.') img.data.set([...pal[c], 255], (y * w + i * 16 + x) * 4)
      }),
    ),
  )
  ctx.putImageData(img, 0, 0)
}
