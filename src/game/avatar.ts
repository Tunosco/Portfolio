/**
 * Personnage du joueur, composé dans le navigateur à partir de gabarits 16x16 (mêmes codes que
 * tools/extra_characters.py) : corps, tenue, coupe de cheveux, barbe, accessoires, puis couleurs choisies.
 * Sortie : une bande de 12 frames (bas 0-2, gauche 3-5, droite 6-8, haut 9-11), comme characters.png.
 */
type RGB = [number, number, number]
type Grid = string[]
type Option = { id: string; name: string }

/** Teintes de peau, de la plus claire à la plus foncée. */
export const SKINS: { id: string; name: string; S: RGB; s: RGB; E: RGB; M: RGB }[] = [
  { id: 'porcelaine', name: 'Porcelaine', S: [242, 214, 186], s: [186, 158, 130], E: [110, 86, 60], M: [206, 120, 120] },
  { id: 'mate', name: 'Mate', S: [214, 172, 130], s: [163, 128, 92], E: [96, 70, 44], M: [176, 100, 90] },
  { id: 'doree', name: 'Dorée', S: [220, 168, 110], s: [166, 120, 72], E: [88, 62, 36], M: [172, 96, 80] },
  { id: 'basanee', name: 'Basanée', S: [198, 152, 104], s: [146, 106, 68], E: [70, 46, 28], M: [160, 90, 80] },
  { id: 'olive', name: 'Olive', S: [180, 146, 98], s: [130, 102, 64], E: [60, 42, 24], M: [146, 84, 70] },
  { id: 'foncee', name: 'Foncée', S: [166, 116, 74], s: [118, 80, 48], E: [50, 32, 20], M: [130, 70, 60] },
  { id: 'brune', name: 'Brune', S: [140, 94, 60], s: [100, 66, 40], E: [40, 26, 16], M: [114, 62, 52] },
  { id: 'noire', name: 'Noire', S: [116, 76, 46], s: [82, 52, 30], E: [30, 20, 14], M: [100, 56, 46] },
  { id: 'ebene', name: 'Ébène', S: [86, 56, 36], s: [60, 38, 24], E: [20, 14, 10], M: [76, 42, 36] },
]

/* ---------------- couleurs ---------------- */

function hsl(h: number, s: number, l: number): string {
  s /= 100
  l /= 100
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }
  return '#' + [f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('')
}
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB

/** Nuancier : une colonne par teinte (dans l'ordre du cercle chromatique, puis brun et gris), du plus clair au plus foncé. */
const HUES: [string, number, number][] = [
  ['Rouge', 0, 80], ['Orange', 24, 85], ['Ambre', 38, 85], ['Jaune', 50, 85], ['Vert citron', 78, 70], ['Vert', 130, 60],
  ['Émeraude', 152, 60], ['Turquoise', 170, 65], ['Cyan', 188, 75], ['Bleu ciel', 202, 80], ['Bleu', 220, 75],
  ['Indigo', 238, 60], ['Violet', 260, 60], ['Pourpre', 280, 60], ['Magenta', 300, 65], ['Rose', 330, 75], ['Framboise', 348, 75],
  ['Brun', 28, 40], ['Gris', 220, 6],
]
const LIGHTNESS = [95, 88, 78, 67, 56, 46, 38, 30, 23, 16, 9]
export const PALETTE_COLS = HUES.length
/** Ligne par ligne (clair → foncé), colonne par colonne (teintes). */
export const PALETTE: { hex: string; name: string }[] = LIGHTNESS.flatMap((l, row) =>
  HUES.map(([name, h, s]) => ({ hex: hsl(h, s, l), name: `${name}, nuance ${row + 1} sur ${LIGHTNESS.length}` })),
)


// identifiants des anciennes versions (couleurs nommées), gardés pour relire les personnages déjà enregistrés
const LEGACY_HAIR: Record<string, string> = { chatains: '#a17d52', bruns: '#684226', noirs: '#2c262a', blonds: '#e2d4a8', auburn: '#a8522c', gris: '#aaaab0' }
const LEGACY_CLOTH: Record<string, string> = {
  gris: '#646464', anthracite: '#404046', marine: '#284682', ciel: '#5c96d2', vin: '#781e2d',
  rouge: '#c43c3c', vert: '#326e46', orange: '#c86428', violet: '#825ab4', blanc: '#e1e1dc',
}

/* ---------------- gabarits ---------------- */

// corps sans cheveux. S/s peau, E yeux, M bouche, T/t épaules, U devant du haut, b ceinture,
// P/p pantalon, K jupe, k chaussures, W chemise (veste ouverte), A/a chapeau, F/f écharpe, G lunettes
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
  '...kkkk..kkkk...',
]
/** Silhouette féminine : épaules arrondies, cils. */
const FEMALE: Grid = BODY.map((r, y) => (y === 4 ? '....sESSSSEs....' : y === 6 ? '..ttsSSMMSSstt..' : y === 7 ? '.tTTTSSSSSSTTTt.' : r))
const SKIRT: Grid = ['sSSKKKKKKKKKKSSs', '.ssKKKKKKKKKKss.', '...kSSk..kSSk...'] // remplace les lignes 13-15
const SHORTS: Grid = ['sSSpPPPPPPPPpSSs', '.sssSSppppSSsss.', '...kkkk..kkkk...']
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

export const SEXES: Option[] = [
  { id: 'homme', name: 'Homme' },
  { id: 'femme', name: 'Femme' },
]
/** Calques de cheveux posés sur le corps ('.' = transparent). */
export const HAIR_STYLES: (Option & { grid: Grid })[] = [
  { id: 'courts', name: 'Courts', grid: SHORT },
  { id: 'longs', name: 'Longs', grid: LONG },
  { id: 'carre', name: 'Carré', grid: LONG.slice(0, 7) },
  { id: 'queue', name: 'Queue de cheval', grid: [...SHORT.slice(0, 4), '....h......hh...', '............H...', '............H...'] },
  { id: 'rase', name: 'Rasés', grid: [] },
]
// favoris, joues et menton (R/r : couleur de la barbe ; recouvre la bouche)
const BEARD: Grid = ['', '', '', '', '', '....r......r....', '....rRRRRRRr....', '.....RR..RR.....']
export const TOPS: Option[] = [
  { id: 'tshirt', name: 'T-shirt' },
  { id: 'longues', name: 'Manches longues' },
  { id: 'debardeur', name: 'Débardeur' },
  { id: 'veste', name: 'Veste ouverte' },
]
export const BOTTOMS: Option[] = [
  { id: 'pantalon', name: 'Pantalon' },
  { id: 'short', name: 'Short' },
  { id: 'jupe', name: 'Jupe' },
  { id: 'robe', name: 'Robe' },
]
export const HATS: (Option & { grid: Grid })[] = [
  { id: 'aucun', name: 'Aucun', grid: [] },
  { id: 'casquette', name: 'Casquette', grid: ['', '.....AAAAAA.....', '....AAAAAAAA....', '...aaaaaaaaaa...'] },
  { id: 'bonnet', name: 'Bonnet', grid: ['.......AA.......', '.....AAAAAA.....', '....AAAAAAAA....', '....aaaaaaaa....'] },
  { id: 'chapeau', name: 'Chapeau', grid: ['.....AAAAAA.....', '.....AAAAAA.....', '..aaaaaaaaaaaa..'] },
]
export const GLASSES: (Option & { grid: Grid })[] = [
  { id: 'aucunes', name: 'Aucunes', grid: [] },
  { id: 'vue', name: 'Lunettes', grid: ['', '', '', '', '', '.....GEGGEG.....'] },
  { id: 'soleil', name: 'Lunettes de soleil', grid: ['', '', '', '', '', '.....GGGGGG.....'] },
]
const SCARF: Grid = ['', '', '', '', '', '', '', '....fFFFFFFf....', '.........FF.....', '.........F......']

export type Avatar = {
  sex: string
  skin: string
  hair: string
  hairColor: string
  beard: boolean
  beardColor: string
  top: string
  topColor: string
  bottom: string
  bottomColor: string
  shoes: string
  hat: string
  hatColor: string
  glasses: string
  scarf: boolean
  scarfColor: string
}
/** Proche du personnage d'origine (ligne 0 de characters.png). */
export const DEFAULT_AVATAR: Avatar = {
  sex: 'homme', skin: 'porcelaine', hair: 'courts', hairColor: '#a17d52', beard: false, beardColor: '#a17d52',
  top: 'tshirt', topColor: '#646464', bottom: 'pantalon', bottomColor: '#404046', shoes: '#404040',
  hat: 'aucun', hatColor: '#284682', glasses: 'aucunes', scarf: false, scarfColor: '#781e2d',
}

/** Valeurs venues du stockage local : chaque champ inconnu reprend sa valeur par défaut (anciens noms de couleurs convertis). */
export function sanitizeAvatar(raw: unknown): Avatar {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const pick = (key: keyof Avatar, list: Option[]) => (list.some((o) => o.id === r[key]) ? (r[key] as string) : (DEFAULT_AVATAR[key] as string))
  const color = (v: unknown, legacy: Record<string, string> = {}) =>
    typeof v === 'string' ? (/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : legacy[v]) : undefined
  const bool = (key: 'beard' | 'scarf') => (typeof r[key] === 'boolean' ? (r[key] as boolean) : DEFAULT_AVATAR[key])
  const hairColor = color(r.hairColor, LEGACY_HAIR) ?? DEFAULT_AVATAR.hairColor
  return {
    sex: pick('sex', SEXES),
    skin: pick('skin', SKINS),
    hair: pick('hair', HAIR_STYLES),
    hairColor,
    beard: bool('beard'),
    beardColor: color(r.beardColor) ?? hairColor, // avant : barbe de la couleur des cheveux
    top: pick('top', TOPS),
    topColor: color(r.topColor) ?? color(r.top, LEGACY_CLOTH) ?? DEFAULT_AVATAR.topColor, // avant : `top` = couleur du haut
    bottom: pick('bottom', BOTTOMS),
    bottomColor: color(r.bottomColor, LEGACY_CLOTH) ?? DEFAULT_AVATAR.bottomColor,
    shoes: color(r.shoes) ?? DEFAULT_AVATAR.shoes,
    hat: pick('hat', HATS),
    hatColor: color(r.hatColor) ?? DEFAULT_AVATAR.hatColor,
    glasses: pick('glasses', GLASSES),
    scarf: bool('scarf'),
    scarfColor: color(r.scarfColor) ?? DEFAULT_AVATAR.scarfColor,
  }
}

const overlay = (base: Grid, layer: Grid): Grid => base.map((row, y) => [...row].map((c, x) => (layer[y]?.[x] && layer[y][x] !== '.' ? layer[y][x] : c)).join(''))
/** Remplace des lettres dans un rectangle (lignes [y0,y1[, colonnes listées). */
const recolor = (g: Grid, y0: number, y1: number, cols: number[], map: Record<string, string>): Grid =>
  g.map((row, y) => (y < y0 || y >= y1 ? row : [...row].map((c, x) => (cols.includes(x) && map[c] ? map[c] : c)).join('')))
const ARMS = [0, 1, 2, 3, 12, 13, 14, 15]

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
/** Vue de dos : la tête devient une masse de cheveux (D = nuque), ou de peau plus sombre (B, Q = nuque) si rasé ; le chapeau reste. */
function backView(g: Grid): Grid {
  const out = g.map((r) => [...r])
  const head: [number, number][] = []
  for (let y = 0; y < 7; y++) for (let x = 4; x < 12; x++) if (g[y][x] !== '.' && g[y][x] !== 'A' && g[y][x] !== 'a') head.push([x, y])
  const hairy = head.some(([x, y]) => y < 5 && (g[y][x] === 'H' || g[y][x] === 'h')) // au-dessus des yeux : une barbe seule ne compte pas
  const last = Math.max(...head.map(([, y]) => y))
  for (const [x, y] of head) out[y][x] = y === last ? (hairy ? 'D' : 'Q') : hairy ? 'H' : 'B'
  return out.map((r) => r.join(''))
}

export function avatarFrames(a: Avatar): Grid[] {
  let base = a.sex === 'femme' ? FEMALE : BODY
  if (a.top === 'longues') base = recolor(base, 10, 13, ARMS, { s: 't', S: 'T' })
  if (a.top === 'debardeur') base = recolor(base, 6, 10, ARMS, { t: 's', T: 'S' })
  if (a.top === 'veste') base = recolor(base, 8, 13, [7, 8], { U: 'W', b: 'W' })
  if (a.bottom === 'jupe' || a.bottom === 'robe') base = [...base.slice(0, 13), ...SKIRT]
  if (a.bottom === 'short') base = [...base.slice(0, 13), ...SHORTS]
  if (a.bottom === 'robe') base = recolor(base, 11, 13, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], { b: 'U', t: 'U' }) // ceinture et bas du buste : tissu de la robe (bras exclus)
  base = overlay(base, HAIR_STYLES.find((h) => h.id === a.hair)!.grid)
  if (a.beard) base = overlay(base, BEARD)
  base = overlay(base, GLASSES.find((g) => g.id === a.glasses)!.grid)
  base = overlay(base, HATS.find((h) => h.id === a.hat)!.grid)
  if (a.scarf) base = overlay(base, SCARF)
  const down = [base, liftLeg(base, true), liftLeg(base, false)]
  const rb = sideView(base)
  const right = [rb, liftLeg(rb, true), liftLeg(rb, false)]
  // de dos : ni ouverture de veste ni pan d'écharpe (lignes 8-12)
  const ub = backView(recolor(base, 8, 13, [...Array(16).keys()], { W: 'U', F: 'U' }))
  return [...down, ...right.map(flip), ...right, ub, liftLeg(ub, false), liftLeg(ub, true)]
}

const shade = (c: RGB, f: number): RGB => [Math.floor(c[0] * f), Math.floor(c[1] * f), Math.floor(c[2] * f)]

function palette(a: Avatar): Record<string, RGB> {
  const skin = SKINS.find((s) => s.id === a.skin)!
  const hair = rgb(a.hairColor)
  const top = rgb(a.topColor)
  const bottom = rgb(a.bottomColor)
  const hat = rgb(a.hatColor)
  const scarf = rgb(a.scarfColor)
  return {
    S: skin.S, s: skin.s, E: skin.E, M: skin.M, B: shade(skin.S, 0.8), Q: shade(skin.S, 0.6),
    H: hair, h: shade(hair, 0.7), D: shade(hair, 0.75), R: rgb(a.beardColor), r: shade(rgb(a.beardColor), 0.7),
    U: top, T: shade(top, 0.8), t: shade(top, 0.6), W: [228, 228, 222],
    P: bottom, p: shade(bottom, 0.8), K: a.bottom === 'robe' ? top : bottom,
    b: [176, 128, 82], k: rgb(a.shoes),
    A: hat, a: shade(hat, 0.7), F: scarf, f: shade(scarf, 0.7), G: [34, 34, 40],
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
