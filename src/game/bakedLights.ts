import Phaser from 'phaser'
import { TILE, WORLD_H, WORLD_W } from './cityLayout'

type Lit = Phaser.GameObjects.GameObject & { body?: unknown; depth?: number; setTint?: (c: number) => unknown; getCenter?: () => { x: number; y: number } }

const CELL = 4 // un pixel de la texture d'ombre = 4 px du monde
/** Au-dessus du sol, des murs et des façades (0 à 3), sous les murs intérieurs, fenêtres allumées, enseignes et objets. */
const DEPTH = 3.1
const H2 = 20 ** 2 // hauteur des lumières au-dessus du sol : 5 % de la largeur d'un téléphone, comme Light2D

/** Même formule que le shader Light2D ; `d2` = distance à la lumière, au carré. */
const strength = (l: Phaser.GameObjects.Light, d2: number) =>
  l.visible ? Math.max(0, 1 - (d2 + H2) / l.radius ** 2) * Math.sqrt(H2 / (d2 + H2)) * l.intensity * 255 : 0

/**
 * Éclairage des écrans tactiles : Light2D recalcule toutes les lumières pour chaque pixel à chaque image, trop lourd pour un téléphone.
 * Ici le décor est assombri par une texture calculée une fois, et chaque objet reçoit une teinte unique.
 * shortcut: les phares et le halo du joueur n'éclairent pas le sol, à ajouter en halos si leur absence gêne.
 */
export class BakedLights {
  private objects: Lit[] = []
  private ambient = new Phaser.Display.Color()
  private tex: Phaser.Textures.CanvasTexture

  constructor(private scene: Phaser.Scene) {
    const key = 'baked-lights'
    if (scene.textures.exists(key)) scene.textures.remove(key)
    this.tex = scene.textures.createCanvas(key, (WORLD_W * TILE) / CELL, (WORLD_H * TILE) / CELL)!
    scene.add.image(0, 0, key).setOrigin(0).setScale(CELL).setDepth(DEPTH).setBlendMode(Phaser.BlendModes.MULTIPLY)
  }

  add(o: Lit) {
    this.objects.push(o)
  }

  /** À rappeler quand l'ambiance change (jour / nuit). `moving` : lumières mobiles, exclues de la texture. */
  bake(ambient: number, moving: Set<Phaser.GameObjects.Light | null>) {
    this.ambient = Phaser.Display.Color.IntegerToColor(ambient)
    const ctx = this.tex.getContext()
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = this.ambient.rgba
    ctx.fillRect(0, 0, this.tex.width, this.tex.height)
    ctx.globalCompositeOperation = 'lighter'
    for (const l of this.scene.lights.lights) {
      if (!l.visible || moving.has(l)) continue
      const [x, y, r] = [l.x / CELL, l.y / CELL, l.radius / CELL]
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      for (let i = 0; i <= 10; i++) {
        const k = strength(l, ((i / 10) * l.radius) ** 2)
        g.addColorStop(i / 10, `rgb(${l.color.r * k}, ${l.color.g * k}, ${l.color.b * k})`)
      }
      ctx.fillStyle = g
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    this.tex.refresh()
    this.tex.setFilter(Phaser.Textures.FilterMode.LINEAR) // après refresh, qui remet le filtre « pixel »
    this.objects.forEach((o) => this.tint(o))
  }

  /** À chaque image : personnages et voitures prennent la lumière de l'endroit où ils sont. */
  update() {
    for (const o of this.objects) if (o.body) this.tint(o)
  }

  private tint(o: Lit) {
    if (!o.setTint || !o.getCenter || (o.depth ?? 0) <= DEPTH) return // sous la texture : déjà assombri
    const { x, y } = o.getCenter()
    let { red: r, green: g, blue: b } = this.ambient
    for (const l of this.scene.lights.lights) {
      const k = strength(l, (x - l.x) ** 2 + (y - l.y) ** 2)
      r += l.color.r * k
      g += l.color.g * k
      b += l.color.b * k
    }
    o.setTint(Phaser.Display.Color.GetColor(Math.min(255, r), Math.min(255, g), Math.min(255, b)))
  }
}
