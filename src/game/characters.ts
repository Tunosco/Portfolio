import Phaser from 'phaser'
import type { Facing } from './cityLayout'

/**
 * Feuille public/assets/sprites/characters.png (générée par tools/build_assets.py) :
 * une ligne par personnage, 12 frames : bas 0-2, gauche 3-5, droite 6-8, haut 9-11.
 * Frame 0 de chaque direction = pose immobile, 1 et 2 = pas gauche / pas droit.
 */
export const CHARACTER_COUNT = 31
const DIRS: Facing[] = ['down', 'left', 'right', 'up']

export const idleFrame = (row: number, dir: Facing) => row * 12 + DIRS.indexOf(dir) * 3
export const walkKey = (row: number, dir: Facing) => `c${row}-walk-${dir}`

export function createCharacterAnims(scene: Phaser.Scene) {
  for (let row = 0; row < CHARACTER_COUNT; row++)
    for (const dir of DIRS) {
      const b = idleFrame(row, dir)
      scene.anims.create({
        key: walkKey(row, dir),
        frames: scene.anims.generateFrameNumbers('chars', { frames: [b + 1, b, b + 2, b] }),
        frameRate: 8,
        repeat: -1,
      })
    }
}

/** Joueur : texture 'player' (12 frames composées par avatar.ts), mêmes indices de frame qu'une ligne de la feuille. */
export const playerWalkKey = (dir: Facing) => `player-walk-${dir}`
export function createPlayerAnims(scene: Phaser.Scene) {
  for (const dir of DIRS) {
    if (scene.anims.exists(playerWalkKey(dir))) continue
    const b = idleFrame(0, dir)
    scene.anims.create({ key: playerWalkKey(dir), frames: [b + 1, b, b + 2, b].map((frame) => ({ key: 'player', frame })), frameRate: 8, repeat: -1 })
  }
}

/** Direction dominante d'un vecteur de déplacement. */
export function facingOf(vx: number, vy: number, current: Facing): Facing {
  if (vx === 0 && vy === 0) return current
  if (Math.abs(vx) > Math.abs(vy)) return vx < 0 ? 'left' : 'right'
  return vy < 0 ? 'up' : 'down'
}

/** Oriente un personnage vers un point. */
export function faceTowards(fromX: number, fromY: number, toX: number, toY: number): Facing {
  return facingOf(toX - fromX, toY - fromY, 'down')
}
