"""Génère les assets du jeu à partir des packs Kenney (CC0, tuiles 16x16).

Usage :
    python tools/build_assets.py <dossier_kenney>
    python tools/extra_characters.py   # à relancer ensuite : ajoute les lignes 9 et +

<dossier_kenney> contient les packs décompressés :
    roguelike-modern-city/   (https://kenney.nl/assets/roguelike-modern-city)
    roguelike-characters/    (https://kenney.nl/assets/roguelike-characters)

Sorties (déjà versionnées dans public/assets, le script ne sert qu'à les régénérer) :
    public/assets/tiles/city.png          feuille de tuiles 16x16 sans marge
    public/assets/sprites/characters.png  personnages : 1 ligne par perso, 12 frames
                                          (bas 0-2, gauche 3-5, droite 6-8, haut 9-11)

Kenney ne fournit que des personnages vus de face et immobiles : les frames de
marche et les vues de profil/dos sont dérivées ici, pixel par pixel.
"""
import shutil
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
T = 16
STEP = 17  # 16 px + 1 px de marge dans la feuille Kenney des personnages

# Calques (col, ligne) dans roguelikeChar_transparent.png.
# Un perso = corps, pantalon, chaussures, haut, cheveux.
# L'ordre doit rester celui de CHARACTER_ROWS dans src/game/characters.ts.
CHARACTERS = [
    # 0 joueur : veste sombre, cheveux bruns courts
    [(0, 0), (3, 0), (4, 0), (14, 5), (19, 0)],
    # 1 Gabriel (PNJ d'accueil) : haut cyan
    [(0, 1), (3, 0), (4, 0), (10, 0), (19, 5)],
    # 2 chercheuse data : blouse claire, cheveux longs
    [(0, 0), (3, 1), (4, 1), (10, 4), (20, 4)],
    # 3 collègue dev : haut violet
    [(0, 2), (3, 0), (4, 0), (14, 0), (20, 0)],
    # 4 entrepreneur : veste orange
    [(0, 1), (3, 0), (4, 0), (6, 3), (21, 4)],
    # 5 recruteuse : haut beige
    [(0, 0), (3, 2), (4, 2), (12, 5), (22, 0)],
    # 6 informaticien : haut gris foncé, cheveux gris
    [(0, 1), (3, 0), (4, 0), (16, 9), (23, 4)],
    # 7 archiviste : personnage complet Kenney
    [(1, 5)],
    # 8 personnage caché
    [(0, 3), (3, 0), (4, 0), (12, 9), (25, 4)],
]

HEAD_ROWS = 8  # lignes 0-7 : tête ; 8-12 : torse ; 13-15 : jambes
LEG_TOP = 13


def tile(sheet, c, r):
    return sheet.crop((c * STEP, r * STEP, c * STEP + T, r * STEP + T))


def compose(sheet, layers):
    im = Image.new("RGBA", (T, T))
    for c, r in layers:
        im.alpha_composite(tile(sheet, c, r))
    return im


def shift_rect(im, y0, y1, x0, x1, dx, dy):
    """Déplace le rectangle [x0,x1[ x [y0,y1[ de (dx, dy) en libérant la zone d'origine."""
    out = im.copy()
    part = im.crop((x0, y0, x1, y1))
    out.paste((0, 0, 0, 0), (x0, y0, x1, y1))
    out.alpha_composite(part, (x0 + dx, y0 + dy))
    return out


def lift_leg(im, left):
    x0, x1 = (0, 8) if left else (8, 16)
    return shift_rect(im, LEG_TOP, T, x0, x1, 0, -1)


def back_view(im, skin):
    """Vue de dos : la tête devient une masse de cheveux (ou de peau plus sombre si chauve)."""
    px = im.load()
    head = [(x, y) for y in range(HEAD_ROWS - 1) for x in range(4, 12) if px[x, y][3] > 0]
    hair = [px[x, y] for x, y in head if px[x, y][:3] not in skin]
    if hair:
        color = max(set(hair), key=hair.count)
    else:
        r, g, b, a = px[head[len(head) // 2]]
        color = (int(r * 0.8), int(g * 0.8), int(b * 0.8), a)
    out = im.copy()
    po = out.load()
    for x, y in head:
        po[x, y] = color
    dark = tuple(int(v * 0.75) for v in color[:3]) + (255,)
    last = max(y for _, y in head)
    for x, y in head:
        if y == last:
            po[x, y] = dark  # nuque
    return out


def side_view(im):
    """Profil droit : tête décalée d'1 px vers la droite."""
    return shift_rect(im, 0, HEAD_ROWS, 0, T, 1, 0)


def frames(base, skin):
    down = [base, lift_leg(base, True), lift_leg(base, False)]
    rb = side_view(base)
    right = [rb, lift_leg(rb, True), lift_leg(rb, False)]
    left = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in right]
    ub = back_view(base, skin)
    up = [ub, lift_leg(ub, False), lift_leg(ub, True)]
    return down + left + right + up


def main(src):
    city = src / "roguelike-modern-city"
    chars = src / "roguelike-characters"

    shutil.copy(city / "Tilemap" / "tilemap_packed.png", ROOT / "public/assets/tiles/city.png")

    sheet = Image.open(chars / "Spritesheet" / "roguelikeChar_transparent.png").convert("RGBA")
    skin = {p[:3] for r in range(4) for p in tile(sheet, 0, r).get_flattened_data() if p[3] > 0}

    out = Image.new("RGBA", (T * 12, T * len(CHARACTERS)))
    for row, layers in enumerate(CHARACTERS):
        for i, f in enumerate(frames(compose(sheet, layers), skin)):
            out.alpha_composite(f, (i * T, row * T))
    out.save(ROOT / "public/assets/sprites/characters.png", optimize=True)

    lic = ROOT / "public/assets/licenses"
    lic.mkdir(parents=True, exist_ok=True)
    shutil.copy(city / "License.txt", lic / "kenney-roguelike-modern-city.txt")
    shutil.copy(chars / "License.txt", lic / "kenney-roguelike-characters.txt")
    print("OK :", len(CHARACTERS), "personnages")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]))
