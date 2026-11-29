import { AREAS, buildCity, G, OPENINGS, ZONES, type Area } from '../game/cityLayout'

const css = (c: number, a = 1) => `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`
let city: ReturnType<typeof buildCity> | null = null
const ROAD = new Set([G.asphalt, G.dashH, G.dashV, G.zebraH, G.zebraV])
const GREEN = new Set([G.grass, G.grass2])

/** Dessine le plan simplifié d'un espace (ville ou maison), 1 tuile = `s` px. */
export function drawAreaMap(ctx: CanvasRenderingContext2D, s: number, area: Area, visited: string[], current: string | null) {
  city ??= buildCity()
  const R = AREAS[area]
  const inside = (x: number, y: number) => x >= R.x && x < R.x + R.w && y >= R.y && y < R.y + R.h
  ctx.fillStyle = '#0b1120'
  ctx.fillRect(0, 0, R.w * s, R.h * s)
  for (let y = R.y; y < R.y + R.h; y++)
    for (let x = R.x; x < R.x + R.w; x++) {
      const t = city.ground[y][x]
      if (t < 0) continue
      ctx.fillStyle = ROAD.has(t) ? '#161d2c' : GREEN.has(t) ? '#1d3a2c' : '#26304a'
      ctx.fillRect((x - R.x) * s, (y - R.y) * s, s, s)
    }
  for (const z of ZONES) {
    if (z.area !== area || z.id === 'plaza') continue
    const seen = visited.includes(z.id)
    ctx.fillStyle = css(z.color, seen ? 0.22 : 0.08)
    ctx.fillRect((z.rect.x - R.x) * s, (z.rect.y - R.y) * s, z.rect.w * s, z.rect.h * s)
    if (z.id === current) {
      ctx.strokeStyle = css(z.color, 1)
      ctx.strokeRect((z.rect.x - R.x) * s + 0.5, (z.rect.y - R.y) * s + 0.5, z.rect.w * s - 1, z.rect.h * s - 1)
    }
  }
  ctx.fillStyle = '#3a4560'
  for (const b of city.buildings) ctx.fillRect((b.x - R.x) * s, (b.y - R.y) * s, b.w * s, b.h * s)
  for (const w of [...city.solids, ...city.wallTops]) if (inside(w.x, w.y)) ctx.fillRect((w.x - R.x) * s, (w.y - R.y) * s, w.w * s, w.h * s)
  // couloirs : en ville, passage entre deux toits ; dans une salle, ouverture colorée vers la salle voisine
  ctx.fillStyle = 'rgba(157,123,255,0.85)'
  for (const o of OPENINGS) if (o.area === area) ctx.fillRect((o.rect.x - R.x) * s, (o.rect.y - R.y) * s, o.rect.w * s, o.rect.h * s)
  if (area === 'city') for (const b of city.bridges) ctx.fillRect((b.x - 1 - R.x) * s, (b.y + 0.5 - R.y) * s, (b.w + 2) * s, s)
  ctx.fillStyle = '#4fd1e8'
  for (const it of city.interactables) {
    if (it.id === 'secret-root' || !inside(it.x, it.y)) continue
    ctx.fillRect((it.x - R.x + 0.5) * s - 1, (it.y - R.y + 0.5) * s - 1, Math.max(2, s / 2), Math.max(2, s / 2))
  }
}
