import { useEffect, useRef } from 'react'
import { paintAvatar, type Avatar } from '../game/avatar'

/** Portrait du joueur, composé à partir de son avatar ; `frame` = vue (0 face, 3 gauche, 6 droite, 9 dos). */
export function AvatarPortrait({ avatar, size = 64, frame = 0, label }: { avatar: Avatar; size?: number; frame?: number; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (ctx) paintAvatar(ctx, avatar, frame)
  }, [avatar, frame])
  return <canvas ref={ref} width={16} height={16} className="portrait" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ width: size, height: size }} />
}

/** Portrait d'un personnage, tiré de la feuille characters.png (frame de face). */
export function Portrait({ row, size = 64, label }: { row: number; size?: number; label?: string }) {
  const inner = Math.round(size * 0.75) // marge autour du sprite, qui remplit sinon toute la frame
  const k = inner / 16
  return (
    <span
      className="portrait"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ width: size, height: size, display: 'inline-grid', placeItems: 'center' }}
    >
      <span
        style={{
          width: inner,
          height: inner,
          // la frame a 1 à 2 lignes vides en haut et aucune en bas : on remonte de 0,75 px de sprite
          transform: `translateY(${-0.75 * k}px)`,
          backgroundImage: `url(${import.meta.env.BASE_URL}assets/sprites/characters.png?v=25)`, // même version que BootScene
          backgroundSize: `${192 * k}px auto`,
          backgroundPosition: `0 ${-row * 16 * k}px`,
        }}
      />
    </span>
  )
}
