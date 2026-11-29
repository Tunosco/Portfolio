import { useEffect, useRef } from 'react'
import { MAP_H, MAP_W } from '../game/cityLayout'
import { actions, playerPos, useStore } from '../state/store'
import { drawCityMap } from './mapRender'

/** Plan de la ville + position du joueur (rafraîchie ~10 fois/s). */
export function CityMapCanvas({ scale, className }: { scale: number; className?: string }) {
  const base = useRef<HTMLCanvasElement>(null)
  const dot = useRef<HTMLCanvasElement>(null)
  const visited = useStore((s) => s.progress.zones)
  const zone = useStore((s) => s.zone)

  useEffect(() => {
    const ctx = base.current?.getContext('2d')
    if (ctx) drawCityMap(ctx, scale, visited, zone)
  }, [scale, visited, zone])

  useEffect(() => {
    const id = setInterval(() => {
      const ctx = dot.current?.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, MAP_W * scale, MAP_H * scale)
      const x = playerPos.x * scale
      const y = playerPos.y * scale
      ctx.fillStyle = '#ffa24c'
      ctx.fillRect(x - 2, y - 3, 5, 5)
      ctx.strokeStyle = '#070b14'
      ctx.strokeRect(x - 2.5, y - 3.5, 6, 6)
    }, 100)
    return () => clearInterval(id)
  }, [scale])

  return (
    <div className={`citymap ${className ?? ''}`} style={{ width: MAP_W * scale, height: MAP_H * scale }}>
      <canvas ref={base} width={MAP_W * scale} height={MAP_H * scale} />
      <canvas ref={dot} width={MAP_W * scale} height={MAP_H * scale} />
    </div>
  )
}

export function Minimap() {
  return (
    <button className="minimap" onClick={() => actions.openPanel('map')} aria-label="Ouvrir la carte de la ville (M)" title="Carte (M)">
      <CityMapCanvas scale={2} />
    </button>
  )
}
