import Phaser from 'phaser'
import { TILE, type Action } from './cityLayout'
import { PIXEL_FONT } from './holo'
import { actions } from '../state/store'

/** Cible interactive : objet, panneau ou PNJ, avec sa zone d'approche en pixels. */
export type Target = {
  id: string
  label: string
  zone: Phaser.Geom.Rectangle
  anchor: { x: number; y: number } // où afficher l'invite
  run: () => void
}

export function runAction(a: Action) {
  if (a.type === 'panel') actions.openPanel(a.panel, a.arg)
  else if (a.type === 'talk') actions.talk(a.npc)
  else if (a.type === 'secret') {
    actions.unlockSecret(a.id)
    actions.openPanel(a.panel, a.arg)
  }
}

/** Zone d'approche autour de l'emprise au sol (x, y, w en tuiles). */
export const approachZone = (x: number, y: number, w = 1) => new Phaser.Geom.Rectangle(x * TILE - 10, y * TILE - 6, w * TILE + 20, TILE + 22)

/**
 * Détecte la cible la plus proche des pieds du joueur et affiche l'invite « E  Libellé ».
 */
export class InteractionPrompt {
  private box: Phaser.GameObjects.Container
  private bg: Phaser.GameObjects.Graphics
  private key: Phaser.GameObjects.Text
  private text: Phaser.GameObjects.Text
  current: Target | null = null

  constructor(
    private scene: Phaser.Scene,
    private targets: Target[],
    private touch: boolean,
  ) {
    this.bg = scene.add.graphics()
    this.key = scene.add.text(0, 0, touch ? 'A' : 'E', { fontFamily: PIXEL_FONT, fontSize: '7px', color: '#07111f' }).setResolution(6).setOrigin(0.5)
    this.text = scene.add.text(0, 0, '', { fontFamily: PIXEL_FONT, fontSize: '7px', color: '#ece6da' }).setResolution(6).setOrigin(0, 0.5)
    this.box = scene.add.container(0, 0, [this.bg, this.key, this.text]).setDepth(10000).setVisible(false)
  }

  update(px: number, py: number) {
    let best: Target | null = null
    let bestD = Infinity
    for (const t of this.targets) {
      if (!t.zone.contains(px, py)) continue
      const d = Phaser.Math.Distance.Between(px, py, t.zone.centerX, t.zone.centerY)
      if (d < bestD) {
        bestD = d
        best = t
      }
    }
    if (best !== this.current) {
      this.current = best
      if (best) this.layout(best)
      this.box.setVisible(!!best)
    }
    if (best) this.box.setPosition(Math.round(best.anchor.x), Math.round(best.anchor.y))
  }

  private layout(t: Target) {
    this.text.setText(t.label)
    const kw = Math.max(9, this.key.width + 4)
    const total = t.label ? this.text.width + kw + 9 : kw + 4 // sans libellé : la touche seule
    this.bg.clear()
    this.bg.fillStyle(0x070b14, 0.92).fillRect(-total / 2, -6, total, 12)
    this.bg.lineStyle(1, 0x4fd1e8, 0.8).strokeRect(-total / 2 + 0.5, -5.5, total - 1, 11)
    this.bg.fillStyle(0x4fd1e8, 1).fillRect(-total / 2 + 2, -4, kw, 8)
    this.key.setPosition(-total / 2 + 2 + kw / 2, 0)
    this.text.setPosition(-total / 2 + kw + 5, 0)
  }

  /** Touche affichée dans l'invite (suit les réglages du panneau Commandes ; « A » sur écran tactile). */
  setKeyLabel(label: string) {
    if (this.touch) return
    this.key.setText(label.length > 3 ? label.slice(0, 3) : label)
    if (this.current) this.layout(this.current)
  }

  hide() {
    this.current = null
    this.box.setVisible(false)
  }
}
