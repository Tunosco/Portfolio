import Phaser from 'phaser'
import {
  buildCity,
  districtAt,
  DISTRICTS,
  MAP_H,
  MAP_W,
  PROPS,
  SECRET_ROOM,
  TILE,
  type CityMap,
  type Facing,
  type Npc,
} from '../cityLayout'
import { faceTowards, facingOf, idleFrame, PLAYER_ROW, walkKey } from '../characters'
import { drawHolo, pixelText } from '../holo'
import { approachZone, InteractionPrompt, runAction, type Target } from '../interactions'
import { renderWorld, solidRect } from '../world'
import { actions, gameBus, getState, isUiBlocking, playerPos, prefersReducedMotion, virtualPad } from '../../state/store'

type NpcObj = {
  def: Npc
  sprite: Phaser.Physics.Arcade.Sprite
  facing: Facing
  home: Phaser.Math.Vector2
  next: number
  target: Target
}
type Car = { sprite: Phaser.GameObjects.Image; light: Phaser.GameObjects.Light | null; dir: 1 | -1; speed: number }
type Keys = Record<'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'W' | 'A' | 'S' | 'D' | 'Z' | 'Q' | 'SHIFT' | 'E' | 'SPACE', Phaser.Input.Keyboard.Key>

const WALK = 62
const RUN = 112
const NPC_SPEED = 22

export class CityScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite
  private facing: Facing = 'down'
  private keys!: Keys
  private prompt!: InteractionPrompt
  private npcs: NpcObj[] = []
  private cars: Car[] = []
  private playerLight: Phaser.GameObjects.Light | null = null
  private rain?: Phaser.GameObjects.Particles.ParticleEmitter
  private rainZone = new Phaser.Geom.Rectangle(0, 0, 400, 1)
  private calm = prefersReducedMotion()
  private webgl = false
  private zoneTimer = 0
  private unblockAt = 0
  private interactQueued = false

  constructor() {
    super('city')
  }

  create() {
    const map = buildCity()
    this.webgl = this.renderer.type === Phaser.WEBGL
    if (this.webgl) this.lights.enable().setAmbientColor(0x2c3352)

    const solids = this.physics.add.staticGroup()
    const lit = (o: { setPipeline: (p: string) => unknown }) => {
      if (this.webgl) o.setPipeline('Light2D')
    }
    const addLight = (x: number, y: number, r: number, c: number, i: number) => (this.webgl ? this.lights.addLight(x, y, r, c, i) : null)
    renderWorld(this, map, { solids, lit, addLight }, this.calm)

    const targets: Target[] = []
    this.createInteractables(map, targets, solids)
    this.createPlayer()
    this.createNpcs(map, targets, solids, lit)
    this.createCars(lit)

    this.physics.world.setBounds(0, 0, MAP_W * TILE, MAP_H * TILE)
    this.physics.add.collider(this.player, solids)

    this.playerLight = addLight(this.player.x, this.player.y, 60, 0xbfd4ff, 0.55)

    const cam = this.cameras.main
    cam.setBounds(0, 0, MAP_W * TILE, MAP_H * TILE)
    cam.startFollow(this.player, true, 0.14, 0.14)
    cam.setBackgroundColor('#070b14')
    if (this.webgl) cam.postFX.addVignette(0.5, 0.5, 0.95, 0.28)
    const applyZoom = () => {
      const { width, height } = this.scale
      cam.setZoom(Phaser.Math.Clamp(Math.round(Math.min(width / 430, height / 250)), 2, 6))
    }
    applyZoom()
    this.scale.on('resize', applyZoom)

    this.keys = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,Z,Q,SHIFT,E,SPACE', false) as Keys
    // file d'événements : une frappe très brève (appui + relâchement dans la même frame) compte aussi
    const queue = () => {
      this.interactQueued = true
    }
    this.input.keyboard!.on('keydown-E', queue)
    this.input.keyboard!.on('keydown-SPACE', queue)
    const touch = matchMedia('(pointer: coarse)').matches
    this.prompt = new InteractionPrompt(this, targets, touch)

    if (!this.calm) this.createRain()

    const off = gameBus.on((e) => {
      if (e.type === 'teleport') this.teleport(e.district)
      if (e.type === 'reset') {
        this.teleport('central')
        this.facing = 'down'
      }
    })
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off()
      this.scale.off('resize', applyZoom)
    })
  }

  /* ---------------- création ---------------- */

  private createPlayer() {
    const spawn = DISTRICTS[0].spawn
    this.player = this.physics.add.sprite((spawn.x + 0.5) * TILE, (spawn.y + 1) * TILE, 'chars', idleFrame(PLAYER_ROW, 'down'))
    this.player.setOrigin(0.5, 1)
    this.player.body!.setSize(8, 5).setOffset(4, 11)
    this.player.setCollideWorldBounds(true)
    if (this.webgl) this.player.setPipeline('Light2D')
  }

  private createInteractables(map: CityMap, targets: Target[], solids: Phaser.Physics.Arcade.StaticGroup) {
    for (const it of map.interactables) {
      const run = () => runAction(it.action)
      const onClick = (pointer: Phaser.Input.Pointer) => {
        if (this.fromCanvas(pointer)) run()
      }
      let left = it.x
      let w = 1
      let topY: number
      if ('prop' in it.look) {
        const def = PROPS[it.look.prop]
        const bottom = (it.y + 1) * TILE
        // objets interactifs non soumis à l'éclairage : ils ressortent dans la nuit
        const img = this.add.image(it.x * TILE, bottom, 'city', `prop-${it.look.prop}`).setOrigin(0, 1).setDepth(bottom)
        img.setInteractive({ useHandCursor: true }).on('pointerdown', onClick)
        solidRect(this, solids, it.x * TILE + 1, bottom - def.base, def.w - 2, def.base)
        w = def.w / TILE
        topY = bottom - def.h
        // légende sous l'objet, tirée du libellé (« Projet : BridgeEvent » → « BridgeEvent »)
        const caption = it.label.split(' : ')[1]
        if (caption)
          pixelText(this, it.x * TILE + def.w / 2, bottom + 2, caption, 6, '#9fdcea')
            .setOrigin(0.5, 0)
            .setAlign('center')
            .setWordWrapWidth(70)
            .setDepth(bottom + 1)
            .setAlpha(0.9)
        if (this.webgl) this.lights.addLight(it.x * TILE + def.w / 2, bottom - 4, 34, 0x4fd1e8, 0.6)
      } else {
        w = it.look.w
        left = it.x - Math.floor(w / 2)
        const holo = drawHolo(this, left * TILE, it.y * TILE, w, it.look.h, it.look.holo, it.look.color, it.look.title, this.calm)
        holo.setDepth((it.y + 1) * TILE)
        const H = it.look.h * TILE
        this.add
          .zone(left * TILE, it.y * TILE - H + 6, w * TILE, H + 10)
          .setOrigin(0)
          .setInteractive({ useHandCursor: true })
          .on('pointerdown', onClick)
        solidRect(this, solids, left * TILE, it.y * TILE + 8, w * TILE, 8)
        topY = it.y * TILE - H + 6
        if (this.webgl) this.lights.addLight((left + w / 2) * TILE, it.y * TILE + 4, 60, it.look.color, 1)
      }
      const cx = (left + w / 2) * TILE
      targets.push({ id: it.id, label: it.label, zone: approachZone(left, it.y, w), anchor: { x: cx, y: topY - 9 }, run })
      this.marker(cx, topY - 3)
    }
  }

  /** Phaser écoute aussi la fenêtre : on ignore les clics faits sur l'interface React (HUD, fenêtres). */
  private fromCanvas(pointer: Phaser.Input.Pointer) {
    return !isUiBlocking() && pointer.event?.target === this.game.canvas
  }

  /** Petit chevron cyan qui signale un objet interactif. */
  private marker(x: number, y: number) {
    const g = this.add.graphics().setDepth(9000)
    g.fillStyle(0x4fd1e8, 0.95).fillTriangle(-2.5, -2, 2.5, -2, 0, 1.5)
    g.setPosition(x, y)
    if (!this.calm) this.tweens.add({ targets: g, y: y - 2, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
  }

  private createNpcs(
    map: CityMap,
    targets: Target[],
    solids: Phaser.Physics.Arcade.StaticGroup,
    lit: (o: { setPipeline: (p: string) => unknown }) => void,
  ) {
    const group = this.physics.add.group({ immovable: true, allowGravity: false })
    for (const def of map.npcs) {
      const sprite = this.physics.add.sprite((def.x + 0.5) * TILE, (def.y + 1) * TILE, 'chars', idleFrame(def.row, def.facing))
      sprite.setOrigin(0.5, 1).setImmovable(true)
      sprite.body!.setSize(8, 5).setOffset(4, 11)
      group.add(sprite)
      lit(sprite)
      const target: Target = {
        id: `npc-${def.id}`,
        label: `Parler à ${def.name.split(',')[0]}`,
        zone: new Phaser.Geom.Rectangle(0, 0, 36, 30),
        anchor: { x: 0, y: 0 },
        run: () => {
          const f = faceTowards(sprite.x, sprite.y, this.player.x, this.player.y)
          obj.facing = f
          sprite.anims.stop()
          sprite.setVelocity(0, 0).setFrame(idleFrame(def.row, f))
          runAction({ type: 'talk', npc: def.id })
        },
      }
      const obj: NpcObj = { def, sprite, facing: def.facing, home: new Phaser.Math.Vector2(sprite.x, sprite.y), next: 0, target }
      sprite.setInteractive({ useHandCursor: true }).on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.fromCanvas(pointer)) target.run()
      })
      targets.push(target)
      this.npcs.push(obj)
    }
    this.physics.add.collider(group, solids)
    this.physics.add.collider(this.player, group)
  }

  private createCars(lit: (o: { setPipeline: (p: string) => unknown }) => void) {
    const lanes = [
      { y: 23 * TILE + 4, dir: -1 as const },
      { y: 25 * TILE, dir: 1 as const },
      { y: 47 * TILE + 4, dir: -1 as const },
      { y: 49 * TILE, dir: 1 as const },
    ]
    const kinds = ['carGreen', 'carGray', 'carOrange'] as const
    lanes.forEach((lane, i) => {
      const sprite = this.add
        .image(((i * 37) % MAP_W) * TILE, lane.y, 'city', `prop-${kinds[i % 3]}`)
        .setOrigin(0.5, 1)
        .setDepth(lane.y)
        .setFlipX(lane.dir === 1)
      lit(sprite)
      const light = this.webgl ? this.lights.addLight(sprite.x, lane.y - 6, 46, 0xfff1c4, 0.9) : null
      this.cars.push({ sprite, light, dir: lane.dir, speed: 38 + i * 6 })
    })
  }

  private createRain() {
    this.rain = this.add.particles(0, 0, 'rain', {
      emitZone: { type: 'random', source: this.rainZone, quantity: 1 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
      lifespan: 900,
      speedY: { min: 250, max: 300 },
      speedX: { min: -42, max: -36 },
      rotate: 8,
      alpha: { start: 0.22, end: 0.04 },
      quantity: 2,
      frequency: 24,
      blendMode: 'ADD',
    })
    this.rain.setDepth(9500)
  }

  /* ---------------- boucle ---------------- */

  update(time: number, delta: number) {
    const blocked = isUiBlocking()
    if (blocked) this.unblockAt = time + 220
    const k = this.keys
    const pressed = this.interactQueued || virtualPad.action
    this.interactQueued = false
    virtualPad.action = false

    let vx = 0
    let vy = 0
    let run = false
    if (!blocked) {
      vx = +(k.RIGHT.isDown || k.D.isDown) - +(k.LEFT.isDown || k.A.isDown || k.Q.isDown) + virtualPad.x
      vy = +(k.DOWN.isDown || k.S.isDown) - +(k.UP.isDown || k.W.isDown || k.Z.isDown) + virtualPad.y
      const len = Math.hypot(vx, vy)
      if (len > 1) {
        vx /= len
        vy /= len
      }
      run = k.SHIFT.isDown || virtualPad.run
    }
    const speed = run ? RUN : WALK
    this.player.setVelocity(vx * speed, vy * speed)
    if (Math.abs(vx) + Math.abs(vy) > 0.15) {
      this.facing = facingOf(vx, vy, this.facing)
      this.player.anims.play(walkKey(PLAYER_ROW, this.facing), true)
      this.player.anims.timeScale = run ? 1.7 : 1
    } else {
      this.player.anims.stop()
      this.player.setFrame(idleFrame(PLAYER_ROW, this.facing))
    }
    this.player.setDepth(this.player.y)
    this.playerLight?.setPosition(this.player.x, this.player.y - 8)
    playerPos.x = this.player.x / TILE
    playerPos.y = this.player.y / TILE

    this.updateNpcs(time, blocked)
    this.updateCars(delta)

    if (blocked) this.prompt.hide()
    else {
      this.prompt.update(this.player.x, this.player.y)
      if (pressed && time > this.unblockAt && this.prompt.current) this.prompt.current.run()
    }

    this.zoneTimer -= delta
    if (this.zoneTimer <= 0 && getState().screen === 'game') {
      this.zoneTimer = 250
      const tx = Math.floor(this.player.x / TILE)
      const ty = Math.floor((this.player.y - 2) / TILE)
      actions.visitZone(districtAt(tx, ty)?.id ?? null)
      const r = SECRET_ROOM
      if (tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) actions.unlockSecret('room')
    }

    if (this.rain) {
      const v = this.cameras.main.worldView
      this.rain.setPosition(v.x - 30, v.y - 40)
      this.rainZone.width = v.width + 80
    }
  }

  private updateNpcs(time: number, blocked: boolean) {
    for (const n of this.npcs) {
      const s = n.sprite
      n.target.zone.setTo(s.x - 20, s.y - 18, 40, 46)
      n.target.anchor = { x: s.x, y: s.y - 24 }
      s.setDepth(s.y)
      const talking = getState().dialogue === n.def.id
      if (!n.def.wander || blocked || talking || this.calm) {
        if (s.body!.velocity.lengthSq() > 0) {
          s.setVelocity(0, 0)
          s.anims.stop()
          s.setFrame(idleFrame(n.def.row, n.facing))
        }
        continue
      }
      if (time < n.next) continue
      // alterne pauses et petits trajets autour du point d'origine
      if (s.body!.velocity.lengthSq() > 0 || Math.random() < 0.45) {
        s.setVelocity(0, 0)
        s.anims.stop()
        s.setFrame(idleFrame(n.def.row, n.facing))
        n.next = time + 1500 + Math.random() * 2500
      } else {
        const r = n.def.wander * TILE
        const tx = n.home.x + Phaser.Math.Between(-r, r)
        const ty = n.home.y + Phaser.Math.Between(-r, r)
        const dx = tx - s.x
        const dy = ty - s.y
        const len = Math.hypot(dx, dy) || 1
        n.facing = facingOf(dx, dy, n.facing)
        s.setVelocity((dx / len) * NPC_SPEED, (dy / len) * NPC_SPEED)
        s.anims.play(walkKey(n.def.row, n.facing), true)
        n.next = time + (len / NPC_SPEED) * 1000
      }
    }
  }

  private updateCars(delta: number) {
    const W = MAP_W * TILE
    for (const c of this.cars) {
      const s = c.sprite
      // un piéton sur la voie devant la voiture : elle s'arrête
      const ahead = (this.player.x - s.x) * c.dir
      const sameLane = Math.abs(this.player.y - s.y) < 18
      if (!(sameLane && ahead > 0 && ahead < 46)) s.x += c.dir * c.speed * (delta / 1000)
      if (s.x > W + 40) s.x = -40
      if (s.x < -40) s.x = W + 40
      c.light?.setPosition(s.x + c.dir * 26, s.y - 6)
    }
  }

  private teleport(id: string) {
    const d = DISTRICTS.find((x) => x.id === id)
    if (!d) return
    this.player.setPosition((d.spawn.x + 0.5) * TILE, (d.spawn.y + 1) * TILE)
    this.player.setVelocity(0, 0)
    this.facing = 'up'
    this.player.setFrame(idleFrame(PLAYER_ROW, 'up'))
    this.cameras.main.centerOn(this.player.x, this.player.y)
  }
}
