import Phaser from 'phaser'
import {
  AREAS,
  areaOf,
  buildCity,
  CARS,
  DOORS_IN,
  G,
  INTERIOR,
  MAP_H,
  MAP_W,
  PLACES,
  PROPS,
  TILE,
  WORLD_H,
  WORLD_W,
  zoneAt,
  type Area,
  type CarColor,
  type CityMap,
  type Door,
  type Facing,
  type Npc,
} from '../cityLayout'
import { createPlayerAnims, faceTowards, facingOf, idleFrame, playerWalkKey, walkKey } from '../characters'
import { paintAvatar, type Avatar } from '../avatar'
import { BakedLights } from '../bakedLights'
import { drawHolo, pixelText } from '../holo'
import { approachZone, InteractionPrompt, runAction, type Target } from '../interactions'
import { renderWorld, solidRect, type TrafficSignal, type WorldRefs } from '../world'
import {
  actions,
  codesFor,
  gameBus,
  getState,
  isTouch,
  isUiBlocking,
  playerPos,
  prefersReducedMotion,
  subscribe,
  virtualPad,
  type Bindings,
  type KeyAction,
} from '../../state/store'

type NpcObj = {
  def: Npc
  sprite: Phaser.Physics.Arcade.Sprite
  facing: Facing
  home: Phaser.Math.Vector2
  next: number
  target: Target
}
/** Voiture : se déplace sur un axe, s'arrête devant le joueur ou une autre voiture. Solide. */
type Car = {
  sprite: Phaser.Physics.Arcade.Image
  light: Phaser.GameObjects.Light | null
  axis: 'x' | 'y'
  dir: 1 | -1
  speed: number
}

type SignalColor = 'red' | 'yellow' | 'green'

const WALK = 62
const RUN = 112
const NPC_SPEED = 22
const TRAFFIC_GREEN = 12_000
const TRAFFIC_YELLOW = 2_000
const TRAFFIC_ALL_RED = 1_000
const TRAFFIC_HALF_CYCLE = TRAFFIC_GREEN + TRAFFIC_YELLOW + TRAFFIC_ALL_RED
const TRAFFIC_CYCLE = TRAFFIC_HALF_CYCLE * 2
const SIGNAL_APPROACH = 3 * TILE

export class CityScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite
  private facing: Facing = 'down'
  private keys: Record<KeyAction, Phaser.Input.Keyboard.Key[]> = { up: [], down: [], left: [], right: [], run: [], interact: [] }
  private bindings: Bindings | null = null
  private prompt!: InteractionPrompt
  private npcs: NpcObj[] = []
  private cars: Car[] = []
  private trafficSignals: TrafficSignal[] = []
  private playerLight: Phaser.GameObjects.Light | null = null
  private rain?: Phaser.GameObjects.Particles.ParticleEmitter
  private rainZone = new Phaser.Geom.Rectangle(0, 0, 400, 1)
  private calm = prefersReducedMotion()
  private webgl = false
  private touch = isTouch()
  private baked: BakedLights | null = null // éclairage précalculé, sur écran tactile seulement
  private dayLights = new Map<Phaser.GameObjects.Light, number>() // halos des projets importants, gardés le jour → couleur de nuit
  private projectLights: Phaser.GameObjects.Light[] = [] // halos des bornes : le halo du joueur s'efface à leur approche
  private zoneTimer = 0
  private unblockAt = 0
  private interactQueued = false
  private area: Area = 'city'
  /** Flèche-guide vers la salle des projets ; détruite à la première entrée dans la salle. */
  private guide: Phaser.GameObjects.Container | null = null
  /** Salles (et PNJ, par id) qui ont déjà parlé d'eux-mêmes : le dialogue automatique n'a lieu qu'une fois. */
  private greeted = new Set<string>()
  private transitioning = false
  private ground: number[][] = []
  /** Porte de la cabine d'essayage (tuile x, y) : on y entre en poussant contre elle, comme les autres portes. */
  private cabin: { x: number; y: number; run: () => void } | null = null

  constructor() {
    super('city')
  }

  create() {
    const map = buildCity()
    this.ground = map.ground
    this.webgl = this.renderer.type === Phaser.WEBGL
    this.baked = this.webgl && this.touch ? new BakedLights(this) : null
    if (this.webgl && !this.baked) this.lights.enable()

    const solids = this.physics.add.staticGroup()
    const lit: WorldRefs['lit'] = (o) => {
      if (this.baked) this.baked.add(o)
      else if (this.webgl) o.setPipeline('Light2D')
    }
    const addLight = (x: number, y: number, r: number, c: number, i: number) => (this.webgl ? this.lights.addLight(x, y, r, c, i) : null)
    this.trafficSignals = renderWorld(this, map, { solids, lit, addLight }, this.calm)

    const targets: Target[] = []
    this.createInteractables(map, targets, solids)
    this.createProjectsArrow()
    this.createPlayer(lit)
    this.createNpcs(map, targets, solids, lit)
    this.createCars(lit)

    this.physics.world.setBounds(0, 0, WORLD_W * TILE, WORLD_H * TILE)
    this.physics.add.collider(this.player, solids, (_p, s) => {
      if ((s as Phaser.GameObjects.Zone).getData('pole')) actions.unlockSecret('pole')
    })
    this.physics.add.collider(
      this.player,
      this.cars.map((c) => c.sprite),
    )

    this.playerLight = addLight(this.player.x, this.player.y, 60, 0xbfd4ff, 0.55)

    const cam = this.cameras.main
    if (this.touch) {
      // le rattrapage progressif dépend du nombre d'images par seconde : sur téléphone le joueur dérivait puis tremblait
      cam.setRoundPixels(false)
      this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.centerCamera, this)
    } else cam.startFollow(this.player, true, 0.14, 0.14)
    cam.setBackgroundColor('#070b14')
    if (this.webgl) cam.postFX.addVignette(0.5, 0.5, 0.95, 0.28)
    this.setArea('city')
    const applyZoom = () => {
      // fenêtre entière, pas la scène : l'apparition du HUD rétrécit la scène et faisait tomber l'arrondi d'un cran
      const { innerWidth: width, innerHeight: height } = window
      cam.setZoom(Phaser.Math.Clamp(Math.round(Math.min(width / 430, height / 250)), 2, 6))
      this.fitBounds()
      cam.centerOn(this.player.x, this.player.y - 8) // pas de rattrapage progressif depuis l'ancien cadrage

    }
    applyZoom()
    this.scale.on('resize', applyZoom)

    // touches : reconstruites quand le visiteur les change dans le panneau Commandes
    this.prompt = new InteractionPrompt(this, targets, this.touch)
    this.applyBindings(getState().bindings)
    // jour / nuit : lumière ambiante, et les halos (lumières ponctuelles) seulement la nuit
    let night: boolean | null = null
    const applyNight = () => {
      if (night === getState().night) return
      night = getState().night
      if (this.webgl) {
        const ambient = night ? 0x2c3352 : 0xc9cedb
        this.lights.setAmbientColor(ambient)
        this.lights.lights.forEach((l) => l.setVisible(night! || this.dayLights.has(l)))
        // le jour : couleur à mi-intensité (chaque canal RVB divisé par 2) pour que la légende blanche ressorte
        this.dayLights.forEach((color, l) => l.setColor(night ? color : (color >> 1) & 0x7f7f7f))
        this.baked?.bake(ambient, new Set([this.playerLight, ...this.cars.map((c) => c.light)]))
      }
      cam.setBackgroundColor(night ? '#070b14' : '#8a93a6')
    }
    applyNight()
    const unsubscribe = subscribe(() => {
      const b = getState().bindings
      if (b !== this.bindings) this.applyBindings(b)
      applyNight()
    })
    // file d'événements : une frappe très brève (appui + relâchement dans la même frame) compte aussi
    this.input.keyboard!.on('keydown', (e: KeyboardEvent) => {
      if (this.bindings && codesFor(this.bindings, 'interact').includes(e.keyCode)) this.interactQueued = true
    })

    if (!this.calm) this.createRain()

    const off = gameBus.on((e) => {
      if (e.type === 'teleport') this.teleport(e.place)
      if (e.type === 'reset') this.teleport('plaza')
    })
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off()
      unsubscribe()
      this.scale.off('resize', applyZoom)
      this.events.off(Phaser.Scenes.Events.POST_UPDATE, this.centerCamera, this)
    })
  }

  /** Tactile : caméra calée sur le joueur, arrondie au pixel écran pour que ni lui ni le décor ne tremblent. */
  private centerCamera() {
    const cam = this.cameras.main
    const snap = (v: number) => Math.round(v * cam.zoom) / cam.zoom
    cam.centerOn(snap(this.player.x), snap(this.player.y))
  }

  /* ---------------- touches ---------------- */

  private applyBindings(b: Bindings) {
    this.bindings = b
    const kb = this.input.keyboard!
    Object.values(this.keys)
      .flat()
      .forEach((key) => kb.removeKey(key))
    for (const action of Object.keys(this.keys) as KeyAction[]) this.keys[action] = codesFor(b, action).map((code) => kb.addKey(code, false))
    this.prompt.setKeyLabel(b.interact[0]?.label ?? 'E')
  }

  private down(action: KeyAction) {
    return this.keys[action].some((k) => k.isDown)
  }

  /* ---------------- création ---------------- */

  private createPlayer(lit: WorldRefs['lit']) {
    const spawn = PLACES[0].spawn
    // texture du joueur composée à la volée ; gardée d'un redémarrage de scène à l'autre
    const tex = this.textures.exists('player') ? (this.textures.get('player') as Phaser.Textures.CanvasTexture) : this.textures.createCanvas('player', 16 * 12, 16)!
    for (let i = 0; i < 12; i++) if (!tex.has(String(i))) tex.add(i, 0, i * 16, 0, 16, 16)
    const paint = (a: Avatar) => {
      paintAvatar(tex.getContext(), a)
      tex.refresh()
    }
    let painted = getState().avatar
    paint(painted)
    createPlayerAnims(this)
    const unsubscribe = subscribe(() => {
      if (getState().avatar !== painted) paint((painted = getState().avatar))
    })
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe)
    this.player = this.physics.add.sprite((spawn.x + 0.5) * TILE, (spawn.y + 1) * TILE, 'player', idleFrame(0, 'up'))
    this.player.setOrigin(0.5, 1)
    this.player.body!.setSize(8, 5).setOffset(4, 11)
    this.player.setCollideWorldBounds(true)
    this.facing = 'up'
    lit(this.player)
  }

  private createInteractables(map: CityMap, targets: Target[], solids: Phaser.Physics.Arcade.StaticGroup) {
    for (const it of map.interactables) {
      const action = it.action
      const run = action.type === 'door' ? () => this.useDoor(action.door, action.dir) : () => runAction(action)
      if (it.id === 'wardrobe') this.cabin = { x: it.x, y: it.y, run }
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
        const glow = it.look.glow
        if (caption)
          pixelText(this, it.x * TILE + def.w / 2, bottom + 2, caption, 6, '#ffffff') // blanc : la couleur du halo noyait le texte
            .setOrigin(0.5, 0)
            .setAlign('center')
            .setWordWrapWidth(70)
            .setDepth(bottom + 1)
            .setAlpha(1)
        if (this.webgl) {
          // rayon 44 : les bornes importantes de la salle centrale sont à 96 px d'écart, les halos ne se touchent pas
          const light = this.lights.addLight(it.x * TILE + def.w / 2, bottom - 4, glow ? 44 : 34, glow ?? 0x4fd1e8, glow ? 1.4 : 0.6)
          if (glow) this.dayLights.set(light, glow)
        }
      } else if ('holo' in it.look) {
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
        // tableaux au centre des salles (board-*) : pas de halo
        if (this.webgl && !it.id.startsWith('board-')) this.lights.addLight((left + w / 2) * TILE, it.y * TILE + 4, 60, it.look.color, 1)
      } else {
        // porte : zone cliquable sur la tuile, pas de visuel ajouté
        w = it.look.w
        this.add
          .zone(it.x * TILE, (it.y - 1) * TILE, w * TILE, 2 * TILE)
          .setOrigin(0)
          .setInteractive({ useHandCursor: true })
          .on('pointerdown', onClick)
        topY = (it.y - 1) * TILE
      }
      const cx = (left + w / 2) * TILE
      // panneaux et bornes affichent déjà leur titre : l'invite ne montre que la touche (portes : libellé gardé)
      targets.push({ id: it.id, label: 'none' in it.look ? it.label : '', zone: approachZone(left, it.y, w), anchor: { x: cx, y: topY - 9 }, run })
      if (!it.id.startsWith('exit-')) this.marker(cx, topY - 3)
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

  /** Flèche qui suit le joueur et pointe vers la salle des projets (simple indicateur, non cliquable). */
  private createProjectsArrow() {
    // dessinée pointe vers la droite (angle 0), pivotée vers la porte à chaque image
    const g = this.add.graphics()
    g.fillStyle(0x9d7bff, 0.95).fillTriangle(0, -8, 0, 8, 10, 0).fillRect(-8, -3, 8, 6)
    g.lineStyle(1, 0xffffff, 0.9).strokeTriangle(0, -8, 0, 8, 10, 0)
    const label = pixelText(this, 0, 10, 'PROJETS', 6, '#c9b6ff').setOrigin(0.5, 0)
    this.guide = this.add.container(0, 0, [g, label]).setDepth(9000)
  }

  /** Place la flèche autour du joueur, du côté de la porte des projets (visible seulement dehors). */
  private updateGuide() {
    if (!this.guide) return
    this.guide.setVisible(this.area === 'city')
    const d = DOORS_IN.find((x) => x.id === 'central')!
    const cx = this.player.x
    const cy = this.player.y - 8 // centre du sprite (origine aux pieds)
    const angle = Math.atan2(d.door.y * TILE - cy, (d.door.x + 1) * TILE - cx)
    this.guide.setPosition(cx + Math.cos(angle) * (18 + TILE), cy + Math.sin(angle) * (18 + TILE))
    ;(this.guide.list[0] as Phaser.GameObjects.Graphics).setRotation(angle)
  }

  private createNpcs(
    map: CityMap,
    targets: Target[],
    solids: Phaser.Physics.Arcade.StaticGroup,
    lit: WorldRefs['lit'],
  ) {
    const group = this.physics.add.group({ allowGravity: false })
    for (const def of map.npcs) {
      const sprite = this.physics.add.sprite((def.x + 0.5) * TILE, (def.y + 1) * TILE, 'chars', idleFrame(def.row, def.facing))
      sprite.setOrigin(0.5, 1).setPushable(false)
      sprite.body!.setSize(8, 5).setOffset(4, 11)
      group.add(sprite)
      lit(sprite)
      const target: Target = {
        id: `npc-${def.id}`,
        label: `Parler à ${def.name.split(',')[0]}`,
        zone: new Phaser.Geom.Rectangle(0, 0, 40, 46),
        anchor: { x: 0, y: 0 },
        run: () => {
          const f = faceTowards(sprite.x, sprite.y, this.player.x, this.player.y)
          obj.facing = f
          sprite.anims.stop()
          sprite.setVelocity(0, 0).setFrame(idleFrame(def.row, f))
          actions.unlockSecret(`talk:${def.id}`) // succès « Sociable »
          runAction({ type: 'talk', npc: def.id.startsWith('guard-') && !this.locked(def.id.slice(6)) ? `${def.id}-ok` : def.id })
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

  /** Voitures solides : deux sur la route du bas et sur chaque route latérale. */
  private createCars(lit: WorldRefs['lit']) {
    const W = MAP_W * TILE
    const H = MAP_H * TILE
    const leftRoadCenterX = 1.5 * TILE
    const rightRoadCenterX = (MAP_W - 1.5) * TILE
    const defs: { color: CarColor; axis: 'x' | 'y'; dir: 1 | -1; x: number; y: number; speed: number }[] = [
      { color: 'green', axis: 'x', dir: -1, x: W * 0.7, y: (MAP_H - 2) * TILE + 2, speed: 40 },
      { color: 'orange', axis: 'x', dir: 1, x: W * 0.2, y: MAP_H * TILE - 1, speed: 46 },
      { color: 'gray', axis: 'y', dir: 1, x: leftRoadCenterX - TILE * 0.75, y: H * 0.3, speed: 38 },
      { color: 'green', axis: 'y', dir: -1, x: leftRoadCenterX + TILE * 0.75, y: H * 0.6, speed: 40 },
      { color: 'orange', axis: 'y', dir: 1, x: rightRoadCenterX - TILE * 0.75, y: H * 0.3, speed: 42 },
      { color: 'green', axis: 'y', dir: -1, x: rightRoadCenterX + TILE * 0.75, y: H * 0.6, speed: 42 },
    ]
    const tex = this.textures.get('city')
    defs.forEach((d, i) => {
      const view = d.axis === 'x' ? 'side' : d.dir === 1 ? 'down' : 'up'
      const frame = `car-${d.color}-${view}`
      if (!tex.has(frame)) {
        const [x, y, w, h] = CARS[d.color][view]
        tex.add(frame, 0, x, y, w, h)
      }
      const sprite = this.physics.add.image(d.x, d.y, 'city', frame).setOrigin(0.5, 1).setImmovable(true)
      sprite.setFlipX(d.axis === 'x' && d.dir === 1)
      const body = sprite.body as Phaser.Physics.Arcade.Body
      body.setAllowGravity(false)
      // emprise au sol : la carrosserie, pas le toit dessiné en perspective
      if (d.axis === 'x') body.setSize(sprite.width - 4, 12).setOffset(2, sprite.height - 12)
      else body.setSize(sprite.width - 4, sprite.height - 6).setOffset(2, 4)
      lit(sprite)
      const light = this.webgl ? this.lights.addLight(d.x, d.y, 46, 0xfff1c4, 0.9) : null
      this.cars.push({ sprite, light, axis: d.axis, dir: d.dir, speed: d.speed + i })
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

  /* ---------------- espaces : ville / maison ---------------- */

  private setArea(area: Area) {
    const entered = area !== 'city' && area !== this.area
    this.area = area
    if (area === 'central') {
      this.guide?.destroy()
      this.guide = null
    }
    this.fitBounds()
    this.rain?.setVisible(area === 'city')
    actions.setArea(area)
    if (entered && !this.greeted.has(area)) {
      this.greeted.add(area)
      // salle des projets vue : les vigiles s'écartent de deux cases et libèrent les portes
      if (area === 'central')
        for (const n of this.npcs.filter((g) => g.def.id.startsWith('guard-'))) n.sprite.setPosition(n.sprite.x + 2 * TILE, n.sprite.y)
      this.greet(area)
    }
  }

  /** L'hôte de l'entrée qu'on vient de franchir (le plus proche du joueur) prend la parole. */
  private greet(area: Area) {
    const { x, y } = this.player
    const host = this.npcs
      .filter((n) => n.def.id.startsWith(`host-${area}-`))
      .sort((a, b) => Phaser.Math.Distance.Between(x, y, a.sprite.x, a.sprite.y) - Phaser.Math.Distance.Between(x, y, b.sprite.x, b.sprite.y))[0]
    host?.target.run()
  }

  /** Limites de caméra = l'espace courant, élargies et centrées si la pièce est plus petite que l'écran. */
  private fitBounds() {
    const cam = this.cameras.main
    // à l'intérieur, la caméra parcourt tout le bloc (salles et couloirs)
    const r = this.area === 'city' ? AREAS.city : INTERIOR
    const vw = cam.width / cam.zoom
    const vh = cam.height / cam.zoom
    const w = Math.max(r.w * TILE, vw)
    const h = Math.max(r.h * TILE, vh)
    cam.setBounds(r.x * TILE - (w - r.w * TILE) / 2, r.y * TILE - (h - r.h * TILE) / 2, w, h)
  }

  private moveTo(x: number, y: number, facing: Facing) {
    const area = areaOf(Math.floor(x / TILE), Math.floor((y - 2) / TILE))
    const apply = () => {
      this.player.setPosition(x, y).setVelocity(0, 0)
      this.facing = facing
      this.player.anims.stop()
      this.player.setFrame(idleFrame(0, facing))
      this.setArea(area)
      this.cameras.main.centerOn(x, y)
    }
    if (this.calm || area === this.area) return apply()
    this.transitioning = true
    this.cameras.main.fadeOut(160, 7, 11, 20)
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      apply()
      this.cameras.main.fadeIn(200, 7, 11, 20)
      this.transitioning = false
    })
  }

  private useDoor(id: Door['id'], dir: 'in' | 'out') {
    if (this.transitioning) return
    const d = DOORS_IN.find((x) => x.id === id)!
    if (dir === 'in' && this.locked(id)) {
      // recule le joueur pour ne pas relancer le dialogue en poussant contre la porte
      this.player.setY(Math.max(this.player.y, (d.door.y + 3) * TILE))
      this.npcs.find((n) => n.def.id === `guard-${id}`)?.target.run()
      return
    }
    if (dir === 'in') this.moveTo((d.gap.x + 1) * TILE, (d.gap.y - 1) * TILE, 'up')
    else this.moveTo((d.door.x + 1) * TILE, (d.door.y + 3) * TILE, 'down')
  }

  /** Développement et Associatif restent fermés tant que la salle des projets n'a pas été visitée pendant cette visite
   *  (greeted, pas la progression sauvegardée : sinon un ancien passage ouvrirait les portes d'office). */
  private locked(id: string) {
    return (id === 'jeux' || id === 'asso') && !this.greeted.has('central')
  }

  private teleport(id: string) {
    const p = PLACES.find((x) => x.id === id)
    if (!p) return
    if (this.locked(id)) {
      const d = DOORS_IN.find((x) => x.id === id)!
      this.moveTo((d.door.x + 1) * TILE, (d.door.y + 3) * TILE, 'up')
      this.npcs.find((n) => n.def.id === `guard-${id}`)?.target.run()
      return
    }
    this.moveTo((p.spawn.x + 0.5) * TILE, (p.spawn.y + 1) * TILE, 'up')
  }

  /* ---------------- boucle ---------------- */

  update(time: number, delta: number) {
    const blocked = isUiBlocking() || this.transitioning
    if (blocked) this.unblockAt = time + 220
    const pressed = this.interactQueued || virtualPad.action
    this.interactQueued = false
    virtualPad.action = false

    let vx = 0
    let vy = 0
    let run = false
    if (!blocked) {
      vx = +this.down('right') - +this.down('left') + virtualPad.x
      vy = +this.down('down') - +this.down('up') + virtualPad.y
      run = this.down('run') || virtualPad.walk
    }
    const moving = Math.hypot(vx, vy) > 0.15
    // Le déplacement rapide est le comportement par défaut ; Maj force la marche.
    const speed = moving && !run ? RUN : WALK
    const directionMagnitude = Math.hypot(vx, vy)
    if (directionMagnitude > 0) {
      // Normalise la direction : la vitesse résultante est √(vx² + vy²),
      // sans additionner les composantes horizontale et verticale.
      this.player.setVelocity((vx / directionMagnitude) * speed, (vy / directionMagnitude) * speed)
    } else {
      this.player.setVelocity(0, 0)
    }
    if (moving) {
      this.facing = facingOf(vx, vy, this.facing)
      this.player.anims.play(playerWalkKey(this.facing), true)
      this.player.anims.timeScale = !run ? 1.7 : 1
    } else {
      this.player.anims.stop()
      this.player.setFrame(idleFrame(0, this.facing))
    }
    this.player.setDepth(this.player.y)
    this.playerLight?.setPosition(this.player.x, this.player.y - 8)
    playerPos.x = this.player.x / TILE
    playerPos.y = this.player.y / TILE
    this.updateGuide()

    // portes : on entre en poussant contre la porte, on sort en franchissant la brèche du mur du bas
    if (!blocked && this.area === 'city' && vy < 0)
      for (const d of DOORS_IN) {
        const dx = Math.abs(this.player.x - (d.door.x + 1) * TILE)
        // La porte occupe deux cases : son axe est au centre de ces deux cases.
        // La hitbox (5 px de haut) bute sur la façade avant l'ouverture.
        if (dx < TILE && this.player.y <= (d.door.y + 1) * TILE + 7 && this.player.y > d.door.y * TILE) this.useDoor(d.id, 'in')
      }
    // cabine : porte d'une case ; time > unblockAt évite de rouvrir le panneau dès sa fermeture si on pousse encore
    const c = this.cabin
    if (c && !blocked && time > this.unblockAt && this.area === 'city' && vy < 0) {
      const dx = Math.abs(this.player.x - (c.x + 0.5) * TILE)
      if (dx < TILE / 2 && this.player.y <= (c.y + 1) * TILE + 7 && this.player.y > c.y * TILE) {
        this.player.setY((c.y + 1) * TILE + 10) // recule d'un pas : à la fermeture, on ressort devant la porte
        c.run()
      }
    }
    if (!blocked && this.area !== 'city') {
      const d = DOORS_IN.find((x) => x.id === this.area)!
      // sortie : seulement par la brèche du mur du bas (le couloir du central passe aussi par ce mur)
      if (this.player.y > d.gap.y * TILE + 8 && Math.abs(this.player.x - (d.gap.x + 1) * TILE) < TILE) this.useDoor(d.id, 'out')
      // couloirs : la salle courante suit le joueur (dans un couloir, hors salle, on garde la précédente)
      const a = areaOf(Math.floor(this.player.x / TILE), Math.floor((this.player.y - 2) / TILE))
      if (a !== 'city' && a !== this.area) this.setArea(a)
    }

    this.updateNpcs(time, blocked)
    this.updateCars(time)
    this.baked?.update()

    // Ambre parle d'elle-même la première fois qu'on passe : zone de 3 tuiles autour d'elle, plus large que le chemin (4 tuiles)
    if (!blocked && !this.greeted.has('recruiter')) {
      const claire = this.npcs.find((n) => n.def.id === 'recruiter')
      if (claire && Math.abs(this.player.x - claire.sprite.x) < 3 * TILE && Math.abs(this.player.y - claire.sprite.y) < 3 * TILE) {
        this.greeted.add('recruiter')
        claire.target.run()
      }
    }

    if (blocked) this.prompt.hide()
    else {
      this.prompt.update(this.player.x, this.player.y)
      if (pressed && time > this.unblockAt && this.prompt.current) this.prompt.current.run()
    }
    actions.setCanInteract(!isUiBlocking() && time > this.unblockAt && !!this.prompt.current)

    this.zoneTimer -= delta
    if (this.zoneTimer <= 0 && getState().screen === 'game') {
      this.zoneTimer = 250
      const zone = zoneAt(Math.floor(this.player.x / TILE), Math.floor((this.player.y - 2) / TILE))
      actions.visitZone(zone?.id ?? null)
      const tx = Math.floor(this.player.x / TILE)
      const ty = Math.floor((this.player.y - 2) / TILE)
      const tile = this.ground[ty]?.[tx]
      if (tile === G.grass || tile === G.grass2) actions.unlockSecret('grass')
      // bords de la place : monde à gauche et en haut, solides à droite et en bas (hitbox 8 x 5, origine aux pieds)
      const { x, y } = this.player
      if (this.area === 'city' && (x <= 5 || y <= 6 || x >= MAP_W * TILE - 5 || y >= MAP_H * TILE - 1)) actions.unlockSecret('edge')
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
      const d = getState().dialogue
      // un duo s'arrête ensemble quand on parle à l'un des deux
      const talking = d === n.def.id || (!!d && (d === n.def.follow || this.npcs.some((o) => o.def.id === d && o.def.follow === n.def.id)))
      if (n.def.follow && !blocked && !talking && !this.calm) {
        // marche à côté de son compagnon, une case à sa droite (ou à sa gauche)
        const lead = this.npcs.find((o) => o.def.id === n.def.follow)!
        const dx = lead.sprite.x + (n.def.side ?? 1) * TILE - s.x
        const dy = lead.sprite.y - s.y
        const len = Math.hypot(dx, dy)
        if (len < 3) {
          n.facing = lead.facing
          s.setVelocity(0, 0)
          s.anims.stop()
          s.setFrame(idleFrame(n.def.row, n.facing))
        } else {
          const v = NPC_SPEED * (len > TILE ? 1.4 : 1) // rattrape son retard
          n.facing = facingOf(dx, dy, n.facing)
          s.setVelocity((dx / len) * v, (dy / len) * v)
          s.anims.play(walkKey(n.def.row, n.facing), true)
        }
        continue
      }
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
        const ry = (n.def.wanderY ?? n.def.wander) * TILE
        const ty = n.home.y + Phaser.Math.Between(-ry, ry)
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

  /** Un obstacle (joueur ou voiture) est-il juste devant la voiture, dans sa voie ? */
  private blockedAhead(c: Car) {
    const s = c.sprite
    const cy = s.y - s.height / 2
    const ahead = (o: { x: number; y: number }) => {
      const along = c.axis === 'x' ? (o.x - s.x) * c.dir : (o.y - cy) * c.dir
      const across = c.axis === 'x' ? Math.abs(o.y - cy) : Math.abs(o.x - s.x)
      const reach = (c.axis === 'x' ? s.width : s.height) / 2 + 18
      return along > 0 && along < reach && across < 16
    }
    if (ahead({ x: this.player.x, y: this.player.y - 4 })) {
      actions.unlockSecret('car') // succès « Crash test » : la voiture pile devant le joueur
      return true
    }
    return this.cars.some((o) => o !== c && ahead({ x: o.sprite.x, y: o.sprite.y - o.sprite.height / 2 }))
  }

  private trafficStates(time: number): Record<'horizontal' | 'vertical', SignalColor> {
    const phase = time % TRAFFIC_CYCLE
    if (phase < TRAFFIC_GREEN) return { vertical: 'green', horizontal: 'red' }
    if (phase < TRAFFIC_GREEN + TRAFFIC_YELLOW) return { vertical: 'yellow', horizontal: 'red' }
    if (phase < TRAFFIC_HALF_CYCLE) return { vertical: 'red', horizontal: 'red' }
    if (phase < TRAFFIC_HALF_CYCLE + TRAFFIC_GREEN) return { vertical: 'red', horizontal: 'green' }
    if (phase < TRAFFIC_HALF_CYCLE + TRAFFIC_GREEN + TRAFFIC_YELLOW)
      return { vertical: 'red', horizontal: 'yellow' }
    return { vertical: 'red', horizontal: 'red' }
  }

  private updateTrafficLights(time: number) {
    const states = this.trafficStates(time)
    const colors: Record<SignalColor, number> = {
      red: 0xff4343,
      yellow: 0xffc83d,
      green: 0x43df70,
    }
    const inactive: Record<SignalColor, number> = {
      red: 0x401d25,
      yellow: 0x423921,
      green: 0x1d3d2c,
    }
    for (const signal of this.trafficSignals) {
      const state = states[signal.axis]
      if (signal.state === state) continue
      signal.state = state
      signal.graphics.clear()
      signal.lamps.forEach((lamp, index) => {
        const color = (['red', 'yellow', 'green'] as const)[index]
        signal.graphics.fillStyle(color === state ? colors[color] : inactive[color], 1)
          .fillCircle(lamp.x, lamp.y, color === state ? 2 : 2.5)
        if (color === state)
          signal.graphics.fillStyle(colors[color], 0.35).fillCircle(lamp.x, lamp.y, 4)
      })
    }
  }

  private stoppedAtSignal(car: Car, states: Record<'horizontal' | 'vertical', SignalColor>) {
    const axis = car.axis === 'x' ? 'horizontal' : 'vertical'
    if (states[axis] === 'green') return false

    const sprite = car.sprite
    let distance: number
    if (car.axis === 'y') {
      const stopLine = car.dir === 1 ? 14 * TILE - 8 : 17 * TILE + 8
      const front = car.dir === 1 ? sprite.y - 2 : sprite.y - 25
      distance = car.dir === 1 ? stopLine - front : front - stopLine
    } else {
      const stopLine = car.dir === 1 ? 24 * TILE - 8 : 25 * TILE + 8
      const front = car.dir === 1 ? sprite.x + 16 : sprite.x - 16
      distance = car.dir === 1 ? stopLine - front : front - stopLine
    }
    return distance >= 0 && distance <= SIGNAL_APPROACH
  }

  private updateCars(time: number) {
    const W = MAP_W * TILE
    const H = MAP_H * TILE
    const states = this.trafficStates(time)
    this.updateTrafficLights(time)
    for (const c of this.cars) {
      const s = c.sprite
      const v = this.blockedAhead(c) || this.stoppedAtSignal(c, states) ? 0 : c.dir * c.speed
      s.setVelocity(c.axis === 'x' ? v : 0, c.axis === 'y' ? v : 0)
      // sortie d'écran : la voiture réapparaît de l'autre côté
      if (c.axis === 'x' && (s.x > W + 30 || s.x < -30)) s.body!.reset(c.dir === 1 ? -30 : W + 30, s.y)
      if (c.axis === 'y' && (s.y > H + 40 || s.y < -10)) s.body!.reset(s.x, c.dir === 1 ? -10 : H + 40)
      s.setDepth(s.y)
      if (c.axis === 'x') c.light?.setPosition(s.x + c.dir * 22, s.y - 6)
      else c.light?.setPosition(s.x, c.dir === 1 ? s.y + 6 : s.y - s.height - 6)
    }
  }
}
