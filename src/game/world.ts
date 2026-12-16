import Phaser from "phaser";
import {
  PROPS,
  ROOFS,
  SIGNS,
  TILE,
  type Building,
  type CityMap,
  type Roof,
} from "./cityLayout";
import { pixelText } from "./holo";
import { isTouch } from "../state/store";

const hex = (c: number) => `#${c.toString(16).padStart(6, "0")}`;

/**
 * Toit étiré en « 9-slice » à partir du bloc 2x2 encadré de Kenney :
 * coins copiés tels quels, bords et centre étirés depuis une colonne/ligne neutre.
 */
function roofTexture(scene: Phaser.Scene, roof: Roof, w: number, h: number) {
  const key = `roof-${roof}-${w}x${h}`;
  if (scene.textures.exists(key)) return key;
  const [c, r] = ROOFS[roof];
  const src = scene.textures.get("city").getSourceImage() as HTMLImageElement;
  const W = w * TILE;
  const H = h * TILE;
  const tex = scene.textures.createCanvas(key, W, H)!;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  const S = 32;
  const k = 11;
  const ox = c * TILE;
  const oy = r * TILE;
  const d = (
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ) => ctx.drawImage(src, ox + sx, oy + sy, sw, sh, dx, dy, dw, dh);
  d(0, 0, k, k, 0, 0, k, k);
  d(S - k, 0, k, k, W - k, 0, k, k);
  d(0, S - k, k, k, 0, H - k, k, k);
  d(S - k, S - k, k, k, W - k, H - k, k, k);
  d(k, 0, 1, k, k, 0, W - 2 * k, k);
  d(k, S - k, 1, k, k, H - k, W - 2 * k, k);
  d(0, k, k, 1, 0, k, k, H - 2 * k);
  d(S - k, k, k, 1, W - k, k, k, H - 2 * k);
  d(k, k, 1, 1, k, k, W - 2 * k, H - 2 * k);
  tex.refresh();
  return key;
}

export type WorldRefs = {
  solids: Phaser.Physics.Arcade.StaticGroup;
  lit: (
    o: Phaser.GameObjects.GameObject & { setPipeline: (p: string) => unknown },
  ) => void;
  addLight: (
    x: number,
    y: number,
    radius: number,
    color: number,
    intensity: number,
  ) => Phaser.GameObjects.Light | null;
};

export type TrafficSignal = {
  axis: "horizontal" | "vertical";
  graphics: Phaser.GameObjects.Graphics;
  lamps: { x: number; y: number }[];
  state: "red" | "yellow" | "green" | null;
};

export function solidRect(
  scene: Phaser.Scene,
  solids: Phaser.Physics.Arcade.StaticGroup,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const z = scene.add.zone(x + w / 2, y + h / 2, w, h);
  scene.physics.add.existing(z, true);
  solids.add(z);
  return z;
}

/** Construit tout le décor statique : sol, façades, toits, fenêtres, enseignes, accessoires. */
export function renderWorld(
  scene: Phaser.Scene,
  map: CityMap,
  refs: WorldRefs,
  calm: boolean,
) {
  const trafficSignals: TrafficSignal[] = [];
  const tm = scene.make.tilemap({
    tileWidth: TILE,
    tileHeight: TILE,
    width: map.ground[0].length,
    height: map.ground.length,
  });
  const ts = tm.addTilesetImage("city", "city", TILE, TILE, 0, 0, 0)!;
  for (const [name, data, depth] of [
    ["ground", map.ground, 0],
    ["walls", map.walls, 2],
    ["overlay", map.overlay, 3],
  ] as const) {
    const layer = tm.createBlankLayer(name, ts)!;
    layer.putTilesAt(data as number[][], 0, 0);
    layer.setDepth(depth);
    // battant droit des portes : même tuile que le gauche, retournée horizontalement
    if (name === "overlay")
      for (const b of map.buildings.filter((x) => !x.singleDoor))
        for (const d of b.doors)
          for (const y of [b.y + b.h - 2, b.y + b.h - 1]) {
            const tile = layer.getTileAt(b.x + d + 1, y);
            if (tile) tile.flipX = true;
          }
    if (isTouch()) {
      // caméra non arrondie sur téléphone : les GPU mobiles y lisent le bord des tuiles voisines, le sol se quadrille.
      // Une seule image par calque n'a plus de bords de tuiles. Le décor est statique : dessiné une fois.
      const rt = scene.add
        .renderTexture(0, 0, layer.width, layer.height)
        .setOrigin(0)
        .setDepth(depth);
      rt.draw(layer);
      rt.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      layer.destroy();
      refs.lit(rt);
    } else refs.lit(layer);
  }

  // pseudo-aléatoire déterministe
  let seed = 42;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  map.buildings.forEach((b) => renderBuilding(scene, b, refs, rnd, calm));

  // fenêtres : une partie est allumée (non soumise à l'éclairage = lumineuse)
  const warm = [0xffd7a0, 0xbfeaff, 0xffc1e3];
  map.windows.forEach((wd) => {
    const img = scene.add
      .image(wd.x * TILE, wd.y * TILE, "city", wd.tile)
      .setOrigin(0)
      .setDepth(3.2);
    if (rnd() < 0.55) img.setTint(warm[Math.floor(rnd() * warm.length)]);
    else refs.lit(img);
  });

  map.signs.forEach((s) => {
    const def = SIGNS[s.kind];
    scene.add
      .image(s.x * TILE, s.y * TILE, "city", `sign-${s.kind}`)
      .setOrigin(0)
      .setDepth(4);
    refs.addLight(
      s.x * TILE + def.w / 2,
      s.y * TILE + def.h + 6,
      48,
      def.color,
      0.8,
    );
  });

  map.labels.forEach((l) => {
    const txt = pixelText(
      scene,
      l.x * TILE,
      l.y * TILE,
      l.text,
      8,
      hex(l.color),
    ).setDepth(5);
    txt.setShadow(0, 0, hex(l.color), 6, false, true);
    refs.addLight(l.x * TILE, l.y * TILE + 10, 64, l.color, 0.6);
  });

  map.props.forEach((p) => {
    const def = PROPS[p.kind];
    const displayW = def.displayW ?? def.w;
    const displayH = def.displayH ?? def.h;
    const x = p.x * TILE;
    const bottom = (p.y + 1) * TILE;
    const isTrafficLightBack = p.kind === "trafficLightBack";
    const isTrafficLightDown = p.kind === "trafficLightDown";
    const trafficLightBackPoleHeight = 2 * TILE;
    const imageHeight = isTrafficLightBack
      ? (displayH - trafficLightBackPoleHeight) / 2
      : displayH;
    const trafficLightTexture =
      p.kind === "trafficLight" ? "traffic-light" : null;
    const img = isTrafficLightDown
      ? null
      : trafficLightTexture
        ? scene.add.image(
            x + displayW / 2,
            bottom - displayH / 2,
            trafficLightTexture,
          )
        : scene.add.image(
            x + displayW / 2,
            isTrafficLightBack
              ? bottom - trafficLightBackPoleHeight - imageHeight / 2
              : bottom - displayH / 2,
            "city",
            `prop-${p.kind}`,
          );
    const depth = p.depth ?? bottom;
    if (img) {
      img
        .setOrigin(0.5)
        .setDepth(depth)
        .setRotation(p.rotation ?? 0)
        .setFlipX(!!p.flip)
        .setDisplaySize(displayW, imageHeight);
      refs.lit(img);
    }
    if (isTrafficLightDown) {
      const head = scene.add
        .image(
          x + displayW / 2,
          bottom - displayH + 29 / 2,
          "traffic-light-down",
          "head",
        )
        .setOrigin(0.5)
        .setDepth(depth + 1)
        .setDisplaySize(displayW, 29);
      const pole = scene.add
        .image(
          x + displayW / 2,
          bottom - displayH + 23 + 25 / 2,
          "traffic-light-down",
          "pole",
        )
        .setOrigin(0.5)
        .setDepth(depth - 1)
        .setDisplaySize(displayW, 25);
      refs.lit(pole);
    }
    if (isTrafficLightBack) {
      const poleHeight = trafficLightBackPoleHeight;
      const pole = scene.add
        .image(
          x + displayW / 2,
          bottom - poleHeight / 2,
          "traffic-light-down",
          "pole",
        )
        .setOrigin(0.5)
        .setDepth(depth - 1)
        .setDisplaySize(displayW, poleHeight);
      refs.lit(pole);
    }
    if (isTrafficLightBack || isTrafficLightDown || trafficLightTexture) {
      const headTop = isTrafficLightBack
        ? bottom - trafficLightBackPoleHeight - imageHeight
        : bottom - displayH;
      const lampX =
        x +
        (isTrafficLightBack || isTrafficLightDown
          ? displayW / 2
          : displayW - 2);
      const lampYs = isTrafficLightBack
        ? [headTop + 4, headTop + 12, headTop + 20]
        : [headTop + 8, headTop + 16, headTop + 24];
      trafficSignals.push({
        axis: trafficLightTexture ? "horizontal" : "vertical",
        graphics: scene.add
          .graphics()
          .setDepth(isTrafficLightBack ? depth - 1 : depth + 2),
        lamps: lampYs.map((y) => ({ x: lampX, y })),
        state: null,
      });
    }
    if (p.solid) {
      if (p.kind === "fence")
        solidRect(scene, refs.solids, x, bottom - displayH, displayW, displayH);
      else {
        const base = isTrafficLightBack
          ? def.base
          : def.base * (displayH / def.h);
        const z = solidRect(
          scene,
          refs.solids,
          x + 1,
          bottom - base,
          displayW - 2,
          base,
        );
        if (
          p.kind.startsWith("traffic") ||
          p.kind === "lamp" ||
          p.kind === "streetlight"
        )
          z.setData("pole", true); // succès « Aïe »
      }
    }
    if ("light" in def && def.light)
      refs.addLight(
        x + displayW / 2,
        bottom + def.light.dy,
        def.light.radius,
        def.light.color,
        def.light.intensity,
      );
  });

  map.solids.forEach((r) =>
    solidRect(
      scene,
      refs.solids,
      r.x * TILE,
      r.y * TILE,
      r.w * TILE,
      r.h * TILE,
    ),
  );

  // murs intérieurs vus du dessus : arête claire, corps sombre, ombre portée au sol
  const g = scene.add.graphics().setDepth(3.15);
  map.wallTops.forEach((r) => {
    const x = r.x * TILE;
    const y = r.y * TILE;
    const w = r.w * TILE;
    const h = r.h * TILE;
    g.fillStyle(0x0d1220, 1).fillRect(x, y, w, h);
    g.fillStyle(0x2c3550, 1).fillRect(x + 2, y + 2, w - 4, h - 4);
    g.fillStyle(0x4a5677, 1).fillRect(x + 2, y + 2, w - 4, 1);
    g.fillStyle(0x000000, 0.35).fillRect(x, y + h, w, 3);
  });
  // passerelles des couloirs : au-dessus du joueur (on passe dessous), vitrage lumineux
  const bridge = scene.add.graphics().setDepth(9000);
  const glass = scene.add.graphics().setDepth(9001);
  map.bridges.forEach((r) => {
    const x = r.x * TILE - 3;
    const y = r.y * TILE;
    const w = r.w * TILE + 6;
    const h = r.h * TILE;
    bridge.fillStyle(0x0d1220, 1).fillRect(x, y, w, h);
    bridge.fillStyle(0x2c3550, 1).fillRect(x + 1, y + 2, w - 2, h - 4);
    bridge.fillStyle(0x4a5677, 1).fillRect(x + 1, y + 2, w - 2, 1);
    bridge.fillStyle(0x000000, 0.35).fillRect(x, y + h, w, 4);
    glass.fillStyle(0x9d7bff, 0.75).fillRect(x + 3, y + h / 2 - 2, w - 6, 4);
    refs.addLight(x + w / 2, y + h / 2, 40, 0x9d7bff, 0.7);
  });
  refs.lit(bridge);
  map.lights.forEach((l) =>
    refs.addLight(l.x * TILE, l.y * TILE, l.radius, l.color, l.intensity),
  );
  return trafficSignals;
}

function renderBuilding(
  scene: Phaser.Scene,
  b: Building,
  refs: WorldRefs,
  rnd: () => number,
  calm: boolean,
) {
  const roofH = b.h - 2;
  const roof = scene.add
    .image(b.x * TILE, b.y * TILE, roofTexture(scene, b.roof, b.w, roofH))
    .setOrigin(0)
    .setDepth(1);
  refs.lit(roof);
  solidRect(scene, refs.solids, b.x * TILE, b.y * TILE, b.w * TILE, b.h * TILE);

  // équipements de toit (climatiseurs, aérations) pour casser les grands aplats
  const units = Math.floor((b.w * roofH) / 18);
  for (let i = 0; i < units; i++) {
    const ux = b.x + 1 + Math.floor(rnd() * (b.w - 2));
    const uy = b.y + 1 + Math.floor(rnd() * Math.max(1, roofH - 2));
    const frame = [25, 26, 27, 29, 30][Math.floor(rnd() * 5)] + 14 * 37;
    refs.lit(
      scene.add
        .image(ux * TILE, uy * TILE, "city", frame)
        .setOrigin(0)
        .setDepth(1.5),
    );
  }

  if (b.antenna) {
    const ax = (b.x + b.w - 3) * TILE;
    const ay = (b.y + 1) * TILE;
    const g = scene.add.graphics().setDepth(1.6);
    g.lineStyle(1, 0x8a96ad, 1).lineBetween(ax, ay + 20, ax, ay - 26);
    g.lineBetween(ax - 6, ay - 10, ax + 6, ay - 10).lineBetween(
      ax - 4,
      ay - 18,
      ax + 4,
      ay - 18,
    );
    g.lineBetween(ax, ay + 20, ax - 8, ay + 28).lineBetween(
      ax,
      ay + 20,
      ax + 8,
      ay + 28,
    );
    refs.lit(g);
    const beacon = scene.add
      .rectangle(ax, ay - 27, 3, 3, 0xff4f6a)
      .setDepth(1.7);
    const light = refs.addLight(ax, ay - 27, 50, 0xff4f6a, 1.5);
    if (!calm)
      scene.tweens.add({
        targets: beacon,
        alpha: { from: 1, to: 0.15 },
        duration: 700,
        yoyo: true,
        repeat: -1,
        onUpdate: () => light?.setIntensity(beacon.alpha * 1.5),
      });
  }
}
