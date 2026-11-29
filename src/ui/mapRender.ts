import { buildCity, DISTRICTS, G, MAP_H, MAP_W } from '../game/cityLayout'

const css = (c: number, a = 1) => `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`
let city: ReturnType<typeof buildCity> | null = null
const ROAD = new Set([G.asphalt, G.dashH, G.dashV, G.zebraH, G.zebraV])
const GREEN = new Set([G.grass, G.grass2])

/** Dessine le plan simplifié de la ville (1 tuile = `s` px). */
export function drawCityMap(ctx: CanvasRenderingContext2D, s: number, visited: string[], current: string | null) {
  city ??= buildCity()
  ctx.fillStyle = '#0b1120'
  ctx.fillRect(0, 0, MAP_W * s, MAP_H * s)
  for (let y = 0; y < MAP_H; y++)
    for (let x = 0; x < MAP_W; x++) {
      const t = city.ground[y][x]
      ctx.fillStyle = ROAD.has(t) ? '#161d2c' : GREEN.has(t) ? '#1d3a2c' : '#26304a'
      ctx.fillRect(x * s, y * s, s, s)
    }
  for (const d of DISTRICTS) {
    const seen = visited.includes(d.id)
    const r = d.rect
    ctx.fillStyle = css(d.color, seen ? 0.16 : 0.04)
    ctx.fillRect(r.x * s, r.y * s, r.w * s, r.h * s)
    if (d.main || seen) {
      ctx.strokeStyle = css(d.color, d.id === current ? 1 : seen ? 0.7 : 0.3)
      ctx.lineWidth = d.id === current ? 2 : 1
      ctx.strokeRect(r.x * s + 1, r.y * s + 1, r.w * s - 2, r.h * s - 2)
    }
  }
  for (const b of city.buildings) {
    ctx.fillStyle = '#3a4560'
    ctx.fillRect(b.x * s, b.y * s, b.w * s, b.h * s)
  }
  for (const w of city.solids) {
    ctx.fillStyle = '#3a4560'
    ctx.fillRect(w.x * s, w.y * s, w.w * s, w.h * s)
  }
  for (const it of city.interactables) {
    if (it.id === 'secret-root') continue
    ctx.fillStyle = '#4fd1e8'
    ctx.fillRect((it.x + 0.5) * s - 1, (it.y + 0.5) * s - 1, Math.max(2, s / 2), Math.max(2, s / 2))
  }
}
