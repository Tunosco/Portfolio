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
    this.load.spritesheet('chars', `${base}assets/sprites/characters.png?v=22`, { frameWidth: 16, frameHeight: 16 }) // ?v= : à changer quand la feuille change (cache navigateur)
  }

  create() {
    const tex = this.textures.get('city')
    for (const [k, p] of Object.entries(PROPS)) {
      if (k !== 'trafficLight' && k !== 'trafficLightDown') tex.add(`prop-${k}`, 0, p.x, p.y, p.w, p.h)
    }
    for (const [k, s] of Object.entries(SIGNS)) tex.add(`sign-${k}`, 0, s.x, s.y, s.w, s.h)

    const signal = this.make.graphics({}, false)
    signal.fillStyle(0x121720, 1).fillRect(7, 2, 8, 27)
    signal.fillStyle(0x566273, 1).fillRect(8, 3, 6, 1).fillRect(8, 4, 1, 22)
    signal.fillStyle(0x252e3a, 1).fillRect(9, 4, 3, 22)
    signal.fillStyle(0x05080d, 1).fillRect(12, 4, 3, 22)
    for (const [y, color] of [[8, 0xff4343], [16, 0xffc83d], [24, 0x43df70]] as const) {
      signal.fillStyle(0x343d49, 1).fillRect(12, y - 2, 3, 5)
      signal.fillStyle(color, 1).fillRect(13, y - 1, 2, 3)
      signal.fillStyle(0xffffff, 0.8).fillRect(13, y - 1, 1, 1)
    }
    signal.fillStyle(0x303a49, 1).fillRect(5, 26, 3, 17)
    signal.fillStyle(0x728095, 1).fillRect(5, 27, 1, 15)
    signal.fillStyle(0x303a49, 1).fillRect(6, 23, 3, 4)
    signal.fillStyle(0x161c26, 1).fillRect(3, 43, 8, 4)
    signal.fillStyle(0x697588, 1).fillRect(4, 43, 6, 1)
    signal.generateTexture('traffic-light', 16, 48)
    signal.destroy()

    // Même feu vu de face : les lampes sont centrées sur le mât, donc tournées vers le bas (le joueur).
    const signalDown = this.make.graphics({}, false)
    signalDown.fillStyle(0x121720, 1).fillRect(4, 2, 8, 27)
    signalDown.fillStyle(0x566273, 1).fillRect(5, 3, 6, 1).fillRect(5, 4, 1, 22)
    signalDown.fillStyle(0x252e3a, 1).fillRect(9, 4, 3, 22)
    signalDown.fillStyle(0x05080d, 1).fillRect(6, 4, 3, 22)
    for (const [y, color] of [[8, 0xff4343], [16, 0xffc83d], [24, 0x43df70]] as const) {
      signalDown.fillStyle(0x343d49, 1).fillCircle(8, y, 3)
      signalDown.fillStyle(color, 1).fillCircle(8, y, 2)
      signalDown.fillStyle(0xffffff, 0.9).fillCircle(7, y - 1, 1)
    }
    signalDown.fillStyle(0x303a49, 1).fillRect(6, 26, 3, 17)
    signalDown.fillStyle(0x728095, 1).fillRect(6, 27, 1, 15)
    signalDown.fillStyle(0x303a49, 1).fillRect(7, 23, 3, 4)
    signalDown.fillStyle(0x161c26, 1).fillRect(3, 43, 8, 4)
    signalDown.fillStyle(0x697588, 1).fillRect(4, 43, 6, 1)
    signalDown.generateTexture('traffic-light-down', 16, 48)
    signalDown.destroy()
    const downTexture = this.textures.get('traffic-light-down')
    downTexture.add('head', 0, 0, 0, 16, 29)
    downTexture.add('pole', 0, 0, 23, 16, 25)

    const g = this.make.graphics({}, false)
    g.fillStyle(0xbfe6ff, 1).fillRect(0, 0, 1, 7)
    g.generateTexture('rain', 1, 7)
    g.destroy()

    createCharacterAnims(this)
    this.scene.start('city')
  }
}
