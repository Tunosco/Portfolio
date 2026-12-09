/** Portrait d'un personnage, tiré de la feuille characters.png (frame de face). */
export function Portrait({ row, size = 64, label }: { row: number; size?: number; label?: string }) {
  const k = size / 16
  return (
    <span
      className="portrait"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${import.meta.env.BASE_URL}assets/sprites/characters.png?v=19)`, // même version que BootScene
        backgroundSize: `${192 * k}px auto`,
        backgroundPosition: `0 ${-row * 16 * k}px`,
      }}
    />
  )
}
