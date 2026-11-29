import { useEffect, useRef } from 'react'
import { AREAS, type Area } from '../game/cityLayout'
import { actions, playerPos, useStore } from '../state/store'
import { drawAreaMap } from './mapRender'

/** Plan de l'espace courant + position du joueur (rafraîchie ~10 fois/s). */
export function CityMapCanvas({ scale, area, className }: { scale: number; area?: Area; className?: string }) {
  const base = useRef<HTMLCanvasElement>(null)
  const dot = useRef<HTMLCanvasElement>(null)
  const visited = useStore((s) => s.progress.zones)
  const zone = useStore((s) => s.zone)
  const current = useStore((s) => s.area)
  const shown = area ?? current
  const R = AREAS[shown]

  useEffect(() => {
    const ctx = base.current?.getContext('2d')
    if (ctx) drawAreaMap(ctx, scale, shown, visited, zone)
  }, [scale, shown, visited, zone])

  useEffect(() => {
    const id = setInterval(() => {
      const ctx = dot.current?.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, R.w * scale, R.h * scale)
      const x = (playerPos.x - R.x) * scale
      const y = (playerPos.y - R.y) * scale
      if (x < 0 || y < 0 || x > R.w * scale || y > R.h * scale) return
      ctx.fillStyle = '#ffa24c'
      ctx.fillRect(x - 2, y - 3, 5, 5)
      ctx.strokeStyle = '#070b14'
      ctx.strokeRect(x - 2.5, y - 3.5, 6, 6)
    }, 100)
    return () => clearInterval(id)
  }, [scale, R])

  return (
    <div className={`citymap ${className ?? ''}`} style={{ width: R.w * scale, aspectRatio: `${R.w} / ${R.h}` }}>
      <canvas ref={base} width={R.w * scale} height={R.h * scale} />
      <canvas ref={dot} width={R.w * scale} height={R.h * scale} />
    </div>
  )
}

export function Minimap() {
  return (
    <button className="minimap" onClick={() => actions.openPanel('map')} aria-label="Ouvrir la carte (M)" title="Carte (M)">
      <CityMapCanvas scale={5} />
    </button>
  )
}
