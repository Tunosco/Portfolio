import Phaser from 'phaser'
import { PROPS, SIGNS } from '../cityLayout'
import { createCharacterAnims } from '../characters'

/** Charge les deux feuilles Kenney (16x16) et déclare les frames nommées. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot')
  }

  preload() {
    const base = import.meta.env.BASE_URL
    this.load.spritesheet('city', `${base}assets/tiles/city.png`, { frameWidth: 16, frameHeight: 16 })
    this.load.spritesheet('chars', `${base}assets/sprites/characters.png`, { frameWidth: 16, frameHeight: 16 })
  }

  create() {
    const tex = this.textures.get('city')
    for (const [k, p] of Object.entries(PROPS)) tex.add(`prop-${k}`, 0, p.x, p.y, p.w, p.h)
    for (const [k, s] of Object.entries(SIGNS)) tex.add(`sign-${k}`, 0, s.x, s.y, s.w, s.h)

    const g = this.make.graphics({}, false)
    g.fillStyle(0xbfe6ff, 1).fillRect(0, 0, 1, 7)
    g.generateTexture('rain', 1, 7)
    g.destroy()

    createCharacterAnims(this)
    this.scene.start('city')
  }
}
