import Phaser from 'phaser'
import { DISTRICTS, MAP_H, MAP_W, TILE, type HoloKind } from './cityLayout'

export const PIXEL_FONT = '"Pixelify Sans", monospace'

/** Texte net quel que soit le zoom de la caméra. */
export function pixelText(scene: Phaser.Scene, x: number, y: number, text: string, size: number, color: string) {
  return scene.add
    .text(x, y, text, { fontFamily: PIXEL_FONT, fontSize: `${size}px`, color })
    .setResolution(6)
    .setOrigin(0.5, 0.5)
}

const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`

/**
 * Panneau holographique dessiné (pas d'asset) : projecteur au sol, cadre fin,
 * lignes de balayage, contenu selon le type. Rendu additif, léger scintillement.
 * (x, y) = coin haut-gauche de l'emprise en pixels.
 */
export function drawHolo(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  kind: HoloKind,
  color: number,
  title: string | undefined,
  calm: boolean,
) {
  const W = w * TILE
  const H = h * TILE
  const c = scene.add.container(x, y)
  const g = scene.add.graphics()
  const top = -H + 6 // le panneau flotte au-dessus du projecteur
  // projecteur
  g.fillStyle(0x10151f, 1).fillRect(W / 2 - 6, 10, 12, 5)
  g.fillStyle(color, 0.9).fillRect(W / 2 - 4, 10, 8, 1)
  // faisceau
  g.fillStyle(color, 0.06).fillTriangle(W / 2 - 3, 10, 2, top + H, W - 2, top + H)
  // panneau
  g.fillStyle(color, 0.1).fillRect(1, top, W - 2, H)
  g.lineStyle(1, color, 0.75).strokeRect(1.5, top + 0.5, W - 3, H - 1)
  for (let yy = top + 2; yy < top + H - 1; yy += 2) g.fillStyle(color, 0.06).fillRect(2, yy, W - 4, 1)
  c.add(g)

  const content = scene.add.graphics()
  if (kind === 'screen') {
    // mini tableau de bord : barres + courbe
    const bars = [0.4, 0.7, 0.55, 0.9, 0.65]
    bars.forEach((v, i) => content.fillStyle(color, 0.7).fillRect(5 + i * 4, top + H - 4 - v * (H - 12), 2, v * (H - 12)))
    content.lineStyle(1, 0xffa24c, 0.9).beginPath()
    ;[0.3, 0.5, 0.45, 0.75, 0.6, 0.85].forEach((v, i) => {
      const px = 4 + i * 4.5
      const py = top + H - 4 - v * (H - 12)
      if (i === 0) content.moveTo(px, py)
      else content.lineTo(px, py)
    })
    content.strokePath()
  } else if (kind === 'map') {
    // plan de la ville en miniature
    const sx = (W - 6) / MAP_W
    const sy = (H - 6) / MAP_H
    DISTRICTS.forEach((d) => {
      content.fillStyle(d.color, d.main ? 0.45 : 0.2).fillRect(3 + d.rect.x * sx, top + 3 + d.rect.y * sy, d.rect.w * sx - 1, d.rect.h * sy - 1)
    })
  } else if (kind === 'board') {
    for (let i = 0; i < 3; i++) content.fillStyle(color, 0.55).fillRect(5, top + 12 + i * 4, W - 10 - (i % 2) * 6, 1)
  }
  c.add(content)

  if (kind === 'welcome') {
    c.add(pixelText(scene, W / 2, top + 9, 'WELCOME TO DATA CITY', 9, hex(color)))
    c.add(pixelText(scene, W / 2, top + 21, 'une ville, plusieurs projets, des données à explorer', 6, '#ece6da'))
  } else if (title) {
    c.add(pixelText(scene, W / 2, top + 6, title, 6, hex(color)))
  }

  c.setBlendMode(Phaser.BlendModes.ADD)
  if (!calm) {
    scene.tweens.add({ targets: c, alpha: { from: 0.8, to: 1 }, duration: 900 + Math.random() * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    scene.time.addEvent({
      delay: 3000 + Math.random() * 4000,
      loop: true,
      callback: () => {
        c.setAlpha(0.35)
        scene.time.delayedCall(60, () => c.setAlpha(0.9))
      },
    })
  }
  return c
}
